# TotoSunny 打包、分发与自动更新指南

## 1. Windows 安装包（本机随时一键出包）

已直接生成单文件安装程序：`dist/TotoSunny-Setup.exe`（约 8.4 MB，不含任何个人日历/账号数据）。

- **给朋友安装**：直接把 `dist/TotoSunny-Setup.exe` 发给对方双击即可（默认安装到 `%LocalAppData%\Programs\TotoSunny`，无需管理员权限，自动建桌面/开始菜单快捷方式和卸载入口）。
- **本机重新打包**：修改代码后在 `TotoSunny` 根目录运行：
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\installer\build-setup.ps1
  ```

---

## 2. 一次性开通「Mac 自动打包 (.dmg) + 双端在线更新」

无需拥有 Mac 电脑、也无需购买 \$99/年 Apple 开发者账号：

1. 在 GitHub 上新建一个公开仓库（例如 `你的用户名/TotoSunny`）。
2. 把 `C:\Users\WilliamsC\Documents\Codex\TotoSunny` 目录下的代码上传到这个仓库（已配好 `.gitignore`，不会上传个人日志或临时构建文件）。
3. 在 GitHub 仓库页面打一个标签 `v1.0.0`（或点 **Actions → Release TotoSunny (Windows + macOS) → Run workflow** 填 `1.0.0`）。
4. 约 3 分钟后，GitHub **Releases** 页面会自动生成三个成品安装包：
   - `TotoSunny-Setup.exe`（Windows，支持后续软件内一键自动升级）
   - `TotoSunny-1.0.0-mac-arm64.dmg`（Mac M1/M2/M3/M4 芯片）
   - `TotoSunny-1.0.0-mac-x64.dmg`（Mac Intel 芯片）
   - **关键**：Actions 构建时会自动把你的 GitHub 仓库地址写入安装包内的 `release-config.json`，大家装好后软件就会自动拥有在线检查更新能力！

---

## 3. 以后如何发布新版本（10 秒发版）

以后改完功能，只需把代码推到 GitHub 并打一个新标签（例如 `v1.1.0`）：
- GitHub Actions 会自动打出新版 Windows `.exe` 与 Mac `.dmg` 并发布到 Releases；
- 所有已安装用户的 `TotoSunny` 每天启动时会自动检测一次（也可以在「设置 → 检查更新」手动点）：
  - **Windows 用户**：点击「立即自动更新并重启」→ 自动下载新版并原地覆盖升级，原有日程与设置 100% 保留；
  - **Mac 用户**：点击「下载新版 .dmg 安装包」→ 自动按本机芯片下载并打开新版 `.dmg`，拖入「应用程序」覆盖即可。

---

## 4. 无签名首次打开提示（给朋友的 10 秒说明）

- **Windows**：首次运行如弹出 SmartScreen 蓝框，点 **更多信息 → 仍要运行** 即可。
- **Mac**：首次打开如提示“无法验证开发者 / 已损坏”，在「系统设置 → 隐私与安全性」底部点一次 **仍要打开**，或在终端执行一次：
  ```bash
  xattr -cr /Applications/TotoSunny.app
  ```
  之后永久直接双击打开。
