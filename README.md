# AI-30-Day-Learning-System

一个本地运行、面向零基础 Python 学习者的互动式人工智能学习平台。内置 30 天教材级课程、可运行代码实验、学习进度、笔记、错题记录与 AI 导师，支持一键启动和免安装 EXE 分发。

## 功能

- 30 天完整课程：第 1–10 天 AI 与机器学习基础，第 11–20 天深度学习数学与神经网络，第 21–27 天现代 AI（Dropout、MNIST、CNN、RNN、Transformer、Embedding、微调），第 28–30 天毕业项目。
- 教材级内容：每天 2 个知识点、约 7000–10000 字正文、2 个真实运行过的实验、5 道带解析测验、常见错误分析；第 21–27 天实践任务逐步加码，第 28–30 天为 4 项项目里程碑。
- 排版友好：正文自动分段，【】小标题以黑体呈现，逐行代码解释按句分段，多实验与全部测验题可完整展示。
- 在线 Python 实验：60 个课程实验全部通过内置沙箱验证；支持 NumPy、Pandas、Matplotlib、Scikit-learn、PyTorch，10 秒超时，禁止文件、网络、系统操作。
- 学习追踪：学习进度、学习笔记、实验记录、错题记录保存在 SQLite。
- 默认模拟 AI 导师；`.env` 已预留 OpenAI API、Ollama 的配置位。
- PyTorch 自动检测 CUDA；没有 GPU 时自然使用 CPU。

## 技术栈

后端：Python 3.11、FastAPI、SQLAlchemy、SQLite。前端：React、TypeScript、Vite、Tailwind CSS。实验库：NumPy、Pandas、Matplotlib、Scikit-learn、PyTorch。打包：PyInstaller。

## 快速开始

### 方式一：免安装 EXE（推荐给最终用户）

1. 获取 `dist\AI-Learning-Lab.zip`（或直接使用 `dist\AI-Learning-Lab\AI-Learning-Lab.exe`）。
2. 解压后双击 `AI-Learning-Lab.exe`。
3. 程序自动启动服务并打开浏览器 `http://localhost:8000`，关闭程序窗口即停止。

学习进度保存在解压目录的 `data\learning.db`：压缩包本身不包含任何进度，用户每次解压后首次启动都会从 0 开始；在同一个解压目录里连续使用会保留进度；若解压位置不可写（例如系统目录），会自动回退到用户目录。

### 方式二：一键启动（开发机日常使用）

双击 `AI 学习实验室.lnk` 或 `start-one-click.bat`：脚本自动启动后端、等待服务就绪、打开浏览器访问 `http://localhost:8000`。前端已预构建并由后端托管，只需一个进程、一个网址。

### 方式三：开发模式（热更新）

先安装 **64 位 Python 3.11** 和 **Node.js 20 LTS**。目前请勿用 Python 3.14：本项目固定的 PyTorch/NumPy Windows 轮子未必支持它，pip 会错误地尝试本机 C++ 编译。复制配置：`copy .env.example .env`（Linux/macOS：`cp .env.example .env`）。

Windows 双击 `start.bat`，或手动启动两个终端：

```powershell
cd D:\Code\30dayAI
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000
```

```powershell
cd D:\Code\30dayAI\frontend
npm install
npm run dev
```

前端访问 `http://localhost:5173`，后端文档在 `http://localhost:8000/docs`。

Linux / macOS 使用 `start.sh` 或手动启动（`source .venv/bin/activate` 后同上）。

## 项目结构

```text
.
├── backend/app/            # FastAPI 应用：API、数据库、代码沙箱
├── frontend/src/           # React 单页界面（富文本渲染、多实验/多测验）
├── data/courses.json       # 30 天原始课程（只读基线）
├── data/courses_phase1.json# 30 天升级课程（覆盖式主数据源）
├── data/learning.db        # 开发模式学习数据
├── frontend_dist/          # 预构建前端（一键启动与 EXE 使用）
├── docs/                   # 维护与发布文档
├── work/                   # 课程内容生成与校验脚本
├── run_app.py              # 免安装 EXE 入口
├── start.bat / start.sh    # 开发模式启动
├── start-one-click.bat     # 一键启动
├── build-one-click.bat     # 打包免安装 EXE
└── dist/                   # 打包产物（构建后生成）
```

## 课程内容维护

课程数据的主文件是 `data/courses_phase1.json`，后端启动时按 `day` 覆盖 `data/courses.json` 中的对应天。每课包含：导读、时间分配、学习目标、知识点数组（专业概念、类比、真实应用、数学、工具、代码实验）、实践任务、测验、常见错误、挑战、小结、术语表、参考资料与延伸阅读。

修改课程内容的约定：

- 正文必须分段，小标题单独成段并用【】包裹，前端渲染为黑体。
- 每个实验的 `expected_output` 必须是真实运行结果，修改代码后须在沙箱中重新核对。
- 实验只允许 `math`、`statistics`、`numpy`、`pandas`、`sklearn`、`torch`、`matplotlib`，单块 ≤ 8000 字符，运行 ≤ 10 秒，并固定随机种子。
- `work/` 下的脚本负责内容生成与验证：`validate_days.py` 会运行全部课程实验并对比输出、统计正文字数；修改课程后运行它确认无回归。

详细规范见 [docs/COURSE_EXPANSION_PROMPT.md](docs/COURSE_EXPANSION_PROMPT.md)。

## 打包为免安装 EXE（Windows）

运行 `build-one-click.bat`，脚本会：用虚拟环境构建前端、安装 PyInstaller、把后端与前端打包成 `dist\AI-Learning-Lab\AI-Learning-Lab.exe`，并生成 `dist\AI-Learning-Lab.zip` 分发包。

说明：由于包含 PyTorch，zip 约 200MB；首次启动需要几秒加载。该产物目前只在 Windows 上构建验证，其他系统需在对应平台重新打包。

分发包只包含程序运行所需文件：`docs` 文件夹与 `pastview.md` 等开发文档不会进入压缩包；构建脚本在打包后会自动校验并拒绝包含这些文件。

## 安全提示

代码实验适合本机个人学习，实施了 AST 导入白名单、关键词拦截和超时；它不是多租户生产级沙箱。将应用部署到公网前，请使用 Docker/Firejail 等隔离器、身份验证和速率限制。

## 部署（Docker）

安装 Docker Desktop 后，在项目根目录执行：

```bash
docker compose up --build
```

容器 API 默认监听 `http://localhost:8000`；该最小部署保留 SQLite 数据卷。若用于公网，请在反向代理后部署、限制 CORS、设置认证，并将前端通过静态服务器或同源代理发布。

## 后续计划

- 接入真实 OpenAI、Ollama 导师提供方和对话历史。
- 将课程实验扩展为可视化 notebook 工作流。
- 加入账户、课程导出、学习提醒与多人班级。
- 使用 CPU 版 PyTorch 缩小分发包体积，或提供安装向导版本。

## 贡献

欢迎 issue、文档改进和 pull request。开发流程见 [CONTRIBUTING.md](CONTRIBUTING.md)，首次发布见 [GitHub 上传教程](docs/GITHUB_UPLOAD_GUIDE.md)。
