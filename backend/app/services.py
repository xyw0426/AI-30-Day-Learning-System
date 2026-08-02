"""Small, deliberately constrained services used by the teaching API."""
import ast
import contextlib
import io
import multiprocessing
import os
import subprocess
import sys
import tempfile
from pathlib import Path

SAFE_MODULES = {"math", "statistics", "numpy", "pandas", "sklearn", "torch", "matplotlib"}
FORBIDDEN = ("open(", "__import__", "subprocess", "socket", "requests", "os.", "sys.", "shutil")

def explain_error(error: str) -> str:
    text = error.lower()
    if "mat1 and mat2 shapes cannot be multiplied" in text or "size mismatch" in text:
        return "两个矩阵无法相乘：第一个矩阵的列数必须等于第二个矩阵的行数。用 print(tensor.shape) 检查形状。"
    if "indexerror" in text:
        return "访问了不存在的位置。Python 索引从 0 开始，请先检查列表长度。"
    if "syntaxerror" in text:
        return "代码语法不完整。检查括号、冒号以及缩进是否成对出现。"
    if "nameerror" in text:
        return "使用了未定义的变量或拼错名称。确认变量在使用前已经定义。"
    if "modulenotfounderror" in text:
        return "缺少库。先运行 pip install -r requirements.txt。"
    return "阅读报错的最后一行，它最接近真正原因。把代码缩短为最小例子，再检查变量类型和形状。"


def _execute_in_worker(code: str, queue) -> None:
    """Run one experiment in a spawned child process (used when frozen)."""
    try:
        workdir = tempfile.mkdtemp(prefix="ailab_exp_")
        os.chdir(workdir)
        buf_out = io.StringIO()
        buf_err = io.StringIO()
        with contextlib.redirect_stdout(buf_out), contextlib.redirect_stderr(buf_err):
            exec(compile(code, "<experiment>", "exec"), {"__name__": "__main__"})
        queue.put({"output": buf_out.getvalue(), "error": buf_err.getvalue()})
    except BaseException as exc:
        queue.put({"output": "", "error": f"{type(exc).__name__}: {exc}"})


def _run_frozen(code: str) -> dict:
    ctx = multiprocessing.get_context("spawn")
    queue = ctx.Queue()
    process = ctx.Process(target=_execute_in_worker, args=(code, queue))
    process.start()
    process.join(10)
    if process.is_alive():
        process.terminate()
        process.join(1)
        return {"output": "", "error": "运行超过 10 秒，已停止。", "explanation": "可能存在无限循环，或训练轮数过大；先减少循环次数。"}
    try:
        result = queue.get(timeout=2)
    except Exception:
        result = {"output": "", "error": "运行失败或没有输出。", "explanation": explain_error("")}
    error = (result.get("error") or "").strip()
    return {
        "output": (result.get("output") or "").strip(),
        "error": error,
        "explanation": explain_error(error) if error else "运行成功。试着修改一个参数，观察输出怎样变化。",
    }

def run_code(code: str) -> dict:
    if len(code) > 8000 or any(item in code for item in FORBIDDEN):
        return {"output": "", "error": "检测到不允许的操作。", "explanation": "在线实验只允许计算，不允许文件、网络和系统操作。"}
    try:
        tree = ast.parse(code)
        for node in ast.walk(tree):
            if isinstance(node, ast.Import): names = [x.name.split('.')[0] for x in node.names]
            elif isinstance(node, ast.ImportFrom): names = [(node.module or '').split('.')[0]]
            else: continue
            if any(name not in SAFE_MODULES for name in names):
                raise ValueError("仅允许 math、numpy、pandas、sklearn、torch、matplotlib 等教学库。")
    except (SyntaxError, ValueError) as error:
        return {"output": "", "error": str(error), "explanation": explain_error(str(error))}
    if getattr(sys, "frozen", False):
        return _run_frozen(code)
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "experiment.py"; file.write_text(code, encoding="utf-8")
        try:
            result = subprocess.run([sys.executable, str(file)], cwd=folder, capture_output=True, text=True, timeout=10)
            error = result.stderr.strip()
            return {"output": result.stdout.strip(), "error": error, "explanation": explain_error(error) if error else "运行成功。试着修改一个参数，观察输出怎样变化。"}
        except subprocess.TimeoutExpired:
            return {"output": "", "error": "运行超过 10 秒，已停止。", "explanation": "可能存在无限循环，或训练轮数过大；先减少循环次数。"}

def mock_tutor(question: str, context: str = "") -> str:
    keywords = ["梯度", "矩阵", "神经网络", "过拟合", "Transformer", "损失函数", "分类"]
    topic = next((x for x in keywords if x.lower() in question.lower()), "这个概念")
    return f"关于{topic}，先用直觉理解：它是在根据结果不断调整下一步。\n\n建议先用自己的话复述，再运行一个 5 行的小例子。{(' 当前课程：' + context) if context else ''}\n\n把报错和相关代码贴出来，我可以逐行解释。"
