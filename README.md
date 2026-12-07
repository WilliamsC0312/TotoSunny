<div align="center">

<img src="icons/icon.png" width="96" height="96" alt="TotoSunny Logo" />

# TotoSunny

**晴朗天气 · 智能日历 · 哈基米桌面伙伴**

**简体中文** · Windows 原生超轻量（8.4 MB） & macOS 菜单栏双端应用

全球实时天气与 14 天预报 · 宽格高颜值月历与日程/待办管理 · 30 秒免登录导入日历（iCal / `.ics`）· 可选 Google 日历双向同步 · 本地离线 WebGL2 哈基米桌宠 & Live2D 一键导入 · 内置在线检查更新

[**立即下载 Releases**](https://github.com/WilliamsC0312/TotoSunny/releases/latest) · [**打包与更新指南**](./RELEASE_GUIDE.md) · [**开源致谢 NOTICE**](./NOTICE.md) · [**提交反馈 Issues**](https://github.com/WilliamsC0312/TotoSunny/issues)

<p>
  <a href="https://github.com/WilliamsC0312/TotoSunny/releases/latest"><img src="https://img.shields.io/github/v/release/WilliamsC0312/TotoSunny?style=flat-square&color=f97316&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20(M%20%2F%20Intel)-1e293b?style=flat-square" alt="Platform" />
  <a href="https://github.com/WilliamsC0312/TotoSunny/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/WilliamsC0312/TotoSunny/release.yml?style=flat-square&label=Build" alt="Build Status" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-ea580c?style=flat-square" alt="License: MIT" /></a>
  <a href="./NOTICE.md"><img src="https://img.shields.io/badge/Pet%20Art-CC%20BY--NC--SA%204.0-7c3aed?style=flat-square" alt="Attribution Required" /></a>
</p>

</div>

---

## 立即下载安装

前往 [**Releases 最新版本页**](https://github.com/WilliamsC0312/TotoSunny/releases/latest) 下载对应系统的安装包：

| 系统平台 | 下载文件名 | 体积 | 说明 |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11（64 位）** | `TotoSunny-Setup.exe` | ~8.4 MB | 单文件一键安装，免管理员权限，支持软件内一键原地自动更新 |
| **macOS（M1 / M2 / M3 / M4 芯片）** | `TotoSunny-1.0.0-mac-arm64.dmg` | ~95 MB | 双击打开拖入「应用程序」，支持顶部菜单栏常驻弹出 |
| **macOS（Intel 芯片）** | `TotoSunny-*-mac-x64.dmg` | ~95 MB | 后续版本自动同步构建（适配老款 Intel Mac） |

> [!NOTE]
> **无付费签名首次打开说明（仅首次需要一次）**
> - **Windows**：如弹出 SmartScreen 蓝框提示「Windows 已保护你的电脑」，点击 **更多信息 → 仍要运行** 即可。
> - **macOS**：因个人免费开源项目未购买 Apple 付费公证签名，首次打开如提示「无法验证开发者 / 已损坏」，请在「系统设置 → 隐私与安全性」底部点一次 **仍要打开**，或在终端运行一行命令后即可永久正常打开：
>   ```bash
>   xattr -cr /Applications/TotoSunny.app
>   ```

---

## 核心亮点

- **晴朗天气看板 + 未来降雨贴心预告**：支持全球城市搜索与多城市收藏拖拽排序、24 小时逐时曲线（Apache ECharts）、14 天预报、日本气象厅 1 个月趋势、智能穿衣与带伞建议，以及 Meteocons 动态天气图标。
- **高颜值日历 + 零门槛导入**：
  - 打开即用纯本地模式，双击日期即可记日程与待办，支持中日节假日角标与 24 色 + 自定义 RGB 日历配色；
  - 内置 **30 秒免登录导入向导**：直接粘贴 Google 日历 / Apple iCloud / 学校课表的 `iCal / webcal://` 链接，或导入本地 `.ics` 文件；
  - 同时支持进阶 **Google Calendar + Google Tasks 双向读写同步**。
- **纯本地离线桌宠（零云端依赖）**：
  - 内置 WebGL2 骨骼渲染 **哈基米桌宠**（源自开源项目 `KCFindstr/hagemi-pet-agy`），随每日任务完成度、雨天天气、即将开始的日程与节日联动互动；
  - 支持右键菜单一键导入你自己的 **Live2D 模型**（`.model3.json` / `.model.json` / `.zip`），缩放大小自动记忆。
- **双端统一视觉与自动更新**：
  - 浅色「星穹琉璃」与深色「深空星穹」双模主题，支持跟随系统自动切换；
  - 软件内置 **检查更新**：发现新版本自动提醒，Windows 支持软件内一键自动下载并原地升级，Mac 自动按芯片下载对应 `.dmg`。

---

## 日历导入教程

> 打开 TotoSunny，点击右下角 **「连接我的日历」**，按你平时使用的日历 30 秒即可完成免登录同步：

### 1. Google 日历（推荐 · 30 秒免登录）
1. 打开 [Google 日历设置](https://calendar.google.com/calendar/u/0/r/settings)，在左侧菜单点击你要同步的日历名称；
2. 页面往下滑到 **「整合日历」**，复制 **「iCal 格式的秘密地址」**（以 `.ics` 结尾）；
3. 切回 TotoSunny，弹窗会自动识别剪贴板链接（或手动粘贴），点击 **「一键同步到桌面」** 即可。

### 2. Apple / iCloud 日历（iPhone & Mac 通用）
1. 在 iPhone / Mac 的「日历」App 或 [iCloud 网页版](https://www.icloud.com/calendar/) 中，点击日历右侧的 **ⓘ** 图标；
2. 打开 **「公共日历」** 开关，复制生成的 `webcal://` 共享链接；
3. 粘贴到 TotoSunny 中点击同步，后续新增或修改的日程都会自动更新。

### 3. 学校课表 / 飞书 / Outlook / 本地 `.ics` 文件
- **有订阅链接**：复制 `https://...ics` 或 `webcal://` 链接粘贴即可；
- **只有 `.ics` 文件**（如教务系统或 WakeUp 导出的课表文件）：在向导顶部选择 **「本地 .ics 文件」** 导入，导入后可在桌面自由双击编辑、改色或删除。

---

## Toto 家族成员

<div align="center">
  <img src="icons/toto-family-preview.png" width="92%" alt="Toto Family Icons" />
</div>

- **Totoko** · 翡翠森绿 — 托业学习与真题刷题站
- **TotoSunny** · 暖阳晨曦 — 桌面天气、日历与桌宠伴侣（本项目）
- **Totolens** · 靛紫星穹 — 极速领域学习与知识画布

---

## 本地开发与构建

### Windows（.NET Framework 4.0 + WebView2）
```powershell
# 编译主程序
powershell -ExecutionPolicy Bypass -File .\build.ps1

# 打包单文件安装程序 dist\TotoSunny-Setup.exe
powershell -ExecutionPolicy Bypass -File .\installer\build-setup.ps1
```

### macOS（Electron）
```bash
cd mac
npm install
npm start          # 本地开发运行
npm run dist:mac   # 打包 arm64 + x64 .dmg 到 ../dist
```

---

## 开源许可与致谢

- 本项目主体代码基于 [MIT License](./LICENSE) 开源。
- 内置哈基米桌宠美术资源源自 [KCFindstr/hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)，遵循 **CC BY-NC-SA 4.0**（非商业使用并保留署名），详见 [NOTICE.md](./NOTICE.md)。
