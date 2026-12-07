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

TotoSunny 提供 **「完整功能版」** 和 **「简单版」** 两种日历连接方式，**强烈推荐直接配「完整功能版」**（只需一次性配置约 2 分钟，之后永久享有最舒服的完整体验）：

| 模式 | 编辑权限 | 同步能力 | 适合谁 |
| :--- | :--- | :--- | :--- |
| **🏆 完整功能版（强烈推荐）** | **✓ 有完整编辑权限** | 桌面直接新建 / 修改 / 删除日程，实时双向同步手机与网页 Google 日历 + Google Tasks 待办 | **所有日常主力用户（最完整、最顺手）** |
| **⚡ 简单版（免登录）** | **✗ 无云端编辑权限（仅查看）** | 通过 `.ics` / `webcal://` 订阅链接定时拉取只读日程，或导入一次性本地 `.ics` 课表文件 | 只想在桌面看一眼课表/日程、不需要同步修改的人 |

---

### 方式一：完整功能版 · Google API 双向读写（强烈推荐）

<div align="center">
  <img src="docs/google-calendar-guide.png" width="96%" alt="TotoSunny Google 日历完整功能版 4 步图解指南" />
</div>

> 一次性获取你自己的 Google 桌面应用凭据（全程免费、数据仅存于你本地电脑加密存储）：

1. **创建项目并启用 API**：打开 [Google Cloud Console](https://console.cloud.google.com/apis/library)，新建一个项目（例如 `TotoSunny`），在「API 和服务 → 库」中依次搜索并点击 **启用**：
   - **Google Calendar API**
   - **Google Tasks API**
2. **配置 OAuth 同意屏幕**：进入左侧「OAuth 同意屏幕（Google Auth Platform → 受众）」，用户类型选 **「外部 (External)」**，在 **「测试用户 (Test users)」** 里把你自己的 Gmail 邮箱添加进去并保存。
3. **创建桌面凭据并下载 JSON**：进入 [凭据页面](https://console.cloud.google.com/apis/credentials) → 点顶部 **「+ 创建凭据 → OAuth 客户端 ID」** → 应用类型选 **「桌面应用 (Desktop app)」** → 创建后点击 **「下载 JSON」**。
4. **在 TotoSunny 一键导入授权**：打开 TotoSunny 右下角 **「连接我的日历」** → 在默认的 **「完整功能版」** 里点 **「导入 JSON…」** 选中刚下载的文件 → 点 **「连接 Google」** 在浏览器完成授权，即可享受完整读写与 Tasks 同步！

---

### 方式二：简单版 · 免登录只读链接 / 本地 `.ics` 文件（仅查看）

- **Google 只读链接（不可改回 Google）**：打开 [Google 日历设置](https://calendar.google.com/calendar/u/0/r/settings) → 左侧选中日历 → 下滑到「整合日历」复制「iCal 格式的秘密地址」→ 在 TotoSunny「简单版」粘贴。
- **Apple / iCloud 日历（仅查看）**：在 iPhone / Mac 日历点日历右侧 **ⓘ** → 开启「公共日历」复制 `webcal://` 链接粘贴。
- **本地 `.ics` 课表文件**：切到「简单版 → 本地 `.ics` 文件」导入（导入后仅保存在本机，不同步云端）。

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
