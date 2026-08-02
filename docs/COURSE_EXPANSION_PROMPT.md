# 课程内容维护与扩充规范（30 天）

## 一、当前状态

30 天课程内容已全部扩写完成并验证：第 1–30 天均为教材级内容，共 60 个实验通过项目沙箱真实运行，`expected_output` 与实际输出一致。本文档保留为课程内容的标准规范，供后续修订、扩充或返工时使用。

## 二、项目背景

- 项目根目录：`D:\Code\30dayAI`
- 原始课程：`data/courses.json`（30 天，只读基线，不得删除或修改）
- 升级课程：`data/courses_phase1.json`（当前已覆盖第 1–30 天，是课程内容主数据源）
- 后端：FastAPI，启动时按 `day` 用 `courses_phase1.json` 覆盖 `courses.json`
- 前端：React + Vite，保留现有布局、侧边导航、卡片风格、配色和交互
- 学习数据：开发模式存于 `data/learning.db`；免安装 EXE 存于解压目录 `data\learning.db`
- 代码实验沙箱：只允许 `math`、`statistics`、`numpy`、`pandas`、`sklearn`、`torch`、`matplotlib`；禁止文件、网络、系统操作；单块代码 ≤ 8000 字符；运行 ≤ 10 秒

## 三、内容标准

每课包含：学习目标、导读（分段）、时间分配（约 120 分钟）、2 个知识点、实践任务、知识检测、常见错误、课后挑战、今日小结、术语表、参考资料、延伸阅读。每个知识点包含专业概念、生活类比、真实 AI 应用、数学表达、工具教学和代码实验。

### 教学法

- 教学链条：认知建立 → 直觉理解 → 专业概念 → 数学表达 → 代码实现 → 实际项目
- 先直觉、后公式；每个公式逐符号解释并给数字算例
- 术语首次出现给中文 + 英文原文
- 目标读者：高中学历、有 Python 基础、数学基础薄弱但愿意从直觉开始

### 排版规范

- 正文必须分段，禁止长篇不分段连续文字
- 小标题单独成段并用【】包裹（例如【一、为什么需要数据】），前端渲染为黑体
- 段落之间用空行分隔；导读、实践、挑战、小结等较长文本同样分段
- 逐行代码解释按 3–5 句分组分段，禁止连成一整段

### 实践任务梯度

- 第 1–20 天：实践任务 1–2 项
- 第 21–22 天：2 项任务
- 第 23–27 天：3 项任务
- 第 28–30 天：毕业项目，每天 4 项里程碑（选题与数据、模型设计、训练调参、测试总结）

## 四、代码实验规范

每个 `code_examples` 元素包含：`title`、`code`、`expected_output`、`result_explanation`、`line_by_line`。

1. 可直接复制到“代码实验”文本框运行；禁止依赖外部文件、网络、GPU、GUI 窗口。
2. 只允许白名单库；不要 `import io/os/sys/requests` 等。
3. 如需绘图，代码开头写 `import matplotlib; matplotlib.use("Agg")`，并打印关键数值。
4. 单块 ≤ 8000 字符，运行 ≤ 10 秒；训练任务用小数据、少轮数。
5. 固定随机种子，保证输出可复现。
6. `expected_output` 必须是真实运行输出；修改代码后必须重新运行核对。
7. 正文中出现的每个 Python 命令/API 都要在工具教学或实验说明中解释。
8. 数据演示默认在内存中构造；需要讲 CSV 时，在线实验用内存数据并注明真实项目用法。

## 五、数学与 Python 解释模板

数学函数/符号：名称与作用 → 生活直觉 → 公式（纯文本）→ 每个符号含义 → 数字算例 → 在 AI 中的用途 → 常见误解。

Python 命令/API：名称与作用 → 用到的参数 → 返回值 → 最小例子 → 易错点 → 在本课代码中的位置。

## 六、资料调研与引用

每个知识点保留 1–3 个可核验来源，记录在每课的 `references` 字段。优先级：官方文档（Python、NumPy、pandas、scikit-learn、matplotlib、PyTorch）→ 大学教材与课程（ISLR、PRML、Deep Learning、CS229、MIT 6.036、zh.d2l.ai、周志华《机器学习》、李航《统计学习方法》、Géron、Kaggle Learn、3Blue1Brown）→ 交叉验证。不得编造公式、API 参数、运行结果或 URL。

## 七、数据结构

保持 `courses_phase1.json` 现有字段兼容。每课字段：`day`、`title`、`learning_time`、`time_allocation`、`learning_objectives`、`introduction`、`concepts[]`（`name`、`explanation`、`analogy`、`real_application`、`math`、`tools`、`code_examples[]`）、`math`、`tools`、`code_examples[]`（day 级兼容回退）、`practice`、`quiz[]`、`common_errors[]`、`challenge`、`summary`、`key_terms[]`、`references[]`、`further_reading[]`。

规则：

- 不删除任何已有字段；新增字段全部可选
- 前端优先显示知识点内的数学、工具、实验，缺失时回退到 day 级字段
- 完成后 JSON 必须能通过解析，且 `courses.json` 未被改动

## 八、修改课程的流程

1. 编辑 `data/courses_phase1.json` 中对应 `day`。
2. 若修改实验代码：先在项目沙箱（或沙箱外权限）运行并核对 `expected_output`。
3. 运行 `.\.venv\Scripts\python.exe work\validate_days.py`：它会运行第 1–30 天全部实验并逐字对比输出，同时统计每课正文字数。
4. 前端有改动时运行 `cd frontend && npm run build`。
5. 重新打包 EXE（如需分发）：运行 `build-one-click.bat`。

需要 Python 的操作（校验课程 JSON、运行实验、启动后端、打包）应直接申请沙箱外权限来执行。

`work/` 下的脚本说明：

- `fix_snippets2.py`：从 `work/day*_exp*.py` 重建课程 JSON 的 `code` 字段
- `merge_days.py`：把工作区草稿合并进 `courses_phase1.json` 并校验结构
- `validate_days.py`：全量实验验证与字数统计

## 九、禁止事项

- 不要删除或重命名已有 `day` / `title`，不要修改 `courses.json`
- 不要为凑字数重复堆砌同义句
- 不要编造 API、公式、运行结果或 URL
- 不要引入沙箱外依赖（文件、网络、GPU、超时运行）
- 不要改变网站设计与导航结构
- 不要在不运行校验的情况下批量修改课程内容
- 每个知识点正文不得少于 1500 字；低于标准必须返工

## 十、第 1–30 天内容地图

1. 第 1–10 天：AI 基础与机器学习工程。规则式 vs 学习式、发展史、强/弱 AI 与责任、数据表示、训练/验证/测试、监督学习、无监督与 KMeans、KNN、决策树、线性回归端到端项目。
2. 第 11–20 天：深度学习数学与神经网络。向量、矩阵、函数与导数、梯度与损失、概率、神经元与感知机、多层网络与激活函数、前向传播、反向传播与梯度下降、Epoch 与 Batch。
3. 第 21–27 天：现代 AI。过拟合与 Dropout、MNIST 数字识别、CNN、RNN、Attention 与 Transformer、Embedding 与大语言模型、微调与文本分类。
4. 第 28–30 天：毕业项目。选题与数据准备、模型设计与训练、测试总结与下一步。
