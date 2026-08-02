# 贡献指南

感谢参与 AI-30-Day-Learning-System。项目当前状态：30 天课程内容已全部扩写完成，包含 60 个经过沙箱验证的实验、一键启动和免安装 EXE 打包。

## 开始开发

1. Fork 仓库并克隆自己的副本。
2. 创建分支：`git switch -c feature/简短功能名`。
3. 按 README 安装依赖并启动前后端（开发模式见 README「方式三」）。
4. 保持改动小而聚焦：课程数据放在 `data/courses_phase1.json`，后端逻辑放在 `backend/app`，前端在 `frontend/src`。
5. 验证改动：
   - 前端改动后执行 `cd frontend && npm run build`。
   - 后端改动后至少启动并访问 `/docs` 确认 API 正常。
   - 课程内容改动后运行 `.\.venv\Scripts\python.exe work\validate_days.py`（需沙箱外权限）核对全部实验输出与字数。
6. 提交清晰说明：`git commit -m "feat: 添加学习笔记接口"`，然后推送并创建 Pull Request。

## 课程内容规范

课程主数据在 `data/courses_phase1.json`，后端按 `day` 覆盖 `data/courses.json` 的对应天。每天的结构：

- 导读（分段）、学习目标、时间分配（约 120 分钟）
- 2 个知识点，每个包含：专业概念、生活类比、真实 AI 应用、数学表达、工具教学、代码实验
- 实践任务、4–6 道带解析测验、常见错误、课后挑战、小结、术语表、参考资料、延伸阅读

内容约定：

- 正文必须分段，禁止长篇不分段连续文字；小标题单独成段并用【】包裹，例如【一、为什么需要数据】，前端渲染为黑体。
- 教学顺序：认知建立 → 直觉理解 → 专业概念 → 数学表达 → 代码实现 → 实际项目；先直觉、后公式。
- 公式逐符号解释并给出数字算例；术语首次出现时给中文与英文原文。
- 每个实验必须包含 `title`、`code`、`expected_output`、`result_explanation`、`line_by_line`。
- 实验只允许 `math`、`statistics`、`numpy`、`pandas`、`sklearn`、`torch`、`matplotlib`；单块 ≤ 8000 字符、运行 ≤ 10 秒；固定随机种子。
- `expected_output` 必须是真实运行得到的输出：修改实验代码后，先在项目沙箱中运行并核对，再写回 JSON。

## 内容生成与校验脚本（work/）

- `fix_snippets2.py`：从 `work/day*_exp*.py` 重建课程 JSON 中的 `code` 字段，保证代码与已验证输出一致。
- `merge_days.py`：把工作区草稿合并进 `data/courses_phase1.json` 并做结构校验。
- `validate_days.py`：运行第 1–30 天全部课程实验，逐字对比 `expected_output`，并统计每课正文字数。
- `expand_explanations*.py`：历史内容扩充脚本，仅供追溯，新内容建议直接编辑 JSON。

## 报告问题

Issue 请写明：操作系统、Python/Node 版本、复现步骤、预期结果、实际结果和完整报错（请删除密钥）。安全问题请不要公开 issue，先联系维护者。
