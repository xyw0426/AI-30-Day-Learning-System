# 从零发布到 GitHub

本教程假定你没有 GitHub 经验。命令可在项目根目录 PowerShell（Windows）或终端（Linux/macOS）执行。

## 1. 注册 GitHub

访问 [github.com](https://github.com)，用邮箱注册并完成验证。建议开启双重验证：头像 → Settings → Password and authentication。

## 2. 安装 Git

Windows 从 [git-scm.com](https://git-scm.com/download/win) 下载并安装，默认选项即可。安装后重新打开 PowerShell，运行：

```powershell
git --version
```

若显示“不是内部或外部命令”，关闭并重开终端；仍失败则重新安装并选择把 Git 加入 PATH。

## 3. 配置身份

这只是在提交记录中显示作者名和邮箱：

```bash
git config --global user.name "你的 GitHub 名称"
git config --global user.email "你的注册邮箱"
git config --global init.defaultBranch main
```

检查：`git config --global --list`。邮箱不想公开时，在 GitHub 邮箱设置中启用 no-reply 邮箱，并使用它。

## 4. 创建远程仓库

GitHub 右上角 `+` → **New repository**。名称填 `AI-30-Day-Learning-System`，选择 Public，**不要**勾选 Add README（本项目已有）。点击 Create repository，复制页面提供的 HTTPS 地址，例如 `https://github.com/你的用户名/AI-30-Day-Learning-System.git`。

## 5. 本地初始化与提交

进入本项目根目录，执行：

```bash
git init
git add .
git status
git commit -m "feat: initial AI 30-day learning system"
```

`git status` 用于检查即将提交的内容。确认以下内容没有列出：`.env`、`.venv`、`node_modules`、`data/learning.db`、`frontend_dist`、`build`、`dist`、`work`、`__pycache__`。若已误加入，先补充 `.gitignore`，再执行 `git rm -r --cached 文件夹名`（例如 `git rm -r --cached dist`）。如果提交提示身份未知，回到第 3 步配置用户名和邮箱。

## 6. 连接并推送

将下面地址替换为你的仓库地址：

```bash
git branch -M main
git remote add origin https://github.com/你的用户名/AI-30-Day-Learning-System.git
git push -u origin main
```

首次 HTTPS 推送可能要求登录浏览器或输入 Personal Access Token；GitHub 已不接受账户密码。可按照提示登录，或在 GitHub Settings → Developer settings → Personal access tokens 创建仅仓库权限的 token。出现 `remote origin already exists` 时，用 `git remote set-url origin 你的地址` 替代 add。

## 7. 检查 README 与可选截图

打开仓库主页，GitHub 会自动显示 README（README 已说明 30 天完整课程、一键启动与免安装 EXE 三种使用方式）。如果想补充截图，启动应用后截取主页，创建 `docs/images` 目录并放入 `dashboard.png`，然后：

```bash
git add docs/images/dashboard.png README.md
git commit -m "docs: add dashboard screenshot"
git push
```

README 中可使用 `![学习主页](docs/images/dashboard.png)` 显示图片。图片太大时先压缩，建议小于 1 MB。

## 8. 发布 Release

确认 README、LICENSE 和功能均已提交后，在 GitHub 仓库点击 **Releases** → **Create a new release**：

1. Tag 填 `v1.0.0`，选择 Create new tag。
2. Release title 填 `v1.0.0 - 首次发布`。
3. 说明写入主要功能、已知限制（例如代码运行器仅适合本机学习、EXE 约 200MB、仅 Windows）和升级方法。
4. 点击 Publish release。

Release 是固定版本快照；之后修复 bug 可发布 `v1.0.1`。

如需向用户提供免安装版本，可把构建好的 `dist\AI-Learning-Lab.zip` 上传到 Release 的 Assets 中（在 Release 页面点击 Attach binaries），用户下载解压后双击 `AI-Learning-Lab.exe` 即可运行。

## 9. 日常维护

每次改动的基本流程：

```bash
git status
git add 具体文件
git commit -m "fix: 修复课程进度显示"
git push
```

更新远端后先用 `git pull --rebase origin main`；若冲突，编辑带有 `<<<<<<<` 标记的文件，保留正确内容，再 `git add 文件`、`git rebase --continue`。绝不要提交 `.env` 或 API Key；若误传密钥，立即在服务商处撤销该密钥并从历史中移除。
