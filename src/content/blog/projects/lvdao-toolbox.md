---
title: 滤叨工具箱：只服务一台 OnePlus 13 的内核与刷机工作台
link: lvdao-toolbox
catalog: true
date: 2026-12-07 21:00:00
updated: 2026-12-26 18:00:00
history:
  - date: 2026-12-26 18:00:00
    note: 内核工坊补充 WSL 自检；精选项目替换为 ReKernel-X，管理路线参数说明同步到原向导。
  - date: 2026-12-17 06:50:00
    note: 内核工坊改为直接启动原可视化脚本 build-wizard.ps1，不再生成 config.local.sh，也不再读取或修改 config.sh。
  - date: 2026-12-14 12:00:00
    note: 补上 BakaSU / SukiSU Nova / FinaSU 三条管理器路线、staging 产物分区与首次运行设置。
description: VioletToolBox 的本地 fork：保留 WPF 外壳，把入口收敛到内核构建、刷入与救砖；内核工坊改为直接启动原可视化脚本 build-wizard.ps1，不再读取或修改 config.sh。
cover: /img/covers/lvdao-toolbox.webp
tags:
  - Android
  - OnePlus 13
  - 内核
  - 工具
  - WPF
categories:
  - 项目
---

这是 [Smart-Paocai/VioletToolBox](https://github.com/Smart-Paocai/VioletToolBox) 的本地 fork，不是从零写的新项目。上游的 WPF 外壳、ADB / Fastboot / EDL 封装和刷写代码都保留着，我只把入口收敛到这台机器真正会用的流程：OnePlus 13，`CPH2653` / `sun` / Android 17。

:::warning
**先说清楚上游。** 工具箱的核心来自 **VioletToolBox**，原作者是 **Smart-Paocai** 及贡献者，整体沿用 **GPL-3.0**。这个 fork 做的是裁剪、重排和本地化，不替代上游，也不向上游提 PR。文末的折叠区放了完整署名与分发边界。
:::

## 这次更新了什么

这一轮把内核工坊的编译入口交还给原脚本，工具箱只保留路径管理和产物查看；随后又补了 WSL 自检和精选项目的收尾。

| 改动 | 现在怎么做 |
|---|---|
| 内核工坊直启原脚本 | 选择包含 `build-wizard.ps1` 的 `release\build` 目录，点「启动可视化编译」，在新的控制台窗口运行原脚本 |
| 不再生成配置覆盖层 | 工具箱不再读取或修改 `config.sh`，不再生成 `config.local.sh`，也不传 `--manager` / `--config` / `--dry-run` |
| 功能回到原脚本 | 管理器选择、功能开关、源码同步、签名、清理编译和 dry-run 都由 `build-wizard.ps1` 及其调用的 `wizard.sh` 提供 |
| 编译独立运行 | 编译在独立控制台窗口运行，关闭工具箱不会中止编译；完成后可以在工坊刷新或打开产物目录 |
| 自检更新 | 工具自检改为检查 `build-wizard.ps1` 和任意可用 WSL 发行版 |
| WSL 不再绑死一个发行版 | 检测到 Ubuntu-24.04 或 Ubuntu 时优先显示它，否则选第一个可用发行版；原脚本会自己选择 WSL，设置里不再要求手填发行版 |
| 精选项目跟上内核变化 | 原来的 Re-Kernel 条目换成 ReKernel-X：它基于 Re:Kernel 二次开发，为墓碑模块补 Binder、Signal 和 Network 内核事件 |

## 为什么要 fork

上游功能很全，但大部分入口和这台设备无关。真正高频的只有三件事：编译内核、把 boot 刷进去、刷坏了能救回来。入口越多，误点的机会越大；刷机这件事，误点一次的成本可能是一块砖。

所以这次没有重写外壳，而是保留上游窗口，把侧栏换成自己的工作台。旧功能仍然留着，只是默认折叠起来。

| 改动 | 做法 |
|---|---|
| 入口收敛 | 侧栏只保留常用流程，旧版工具折叠 |
| 脚本原样运行 | 直接启动原 `build-wizard.ps1`，不修改 `config.sh`，也不接管输出 |
| 门禁与身份分开 | 型号 / 代号 / 固件负责拦操作，内核身份单独取证 |
| 管理器隔离 | 三条管理器路线由原脚本管理，一次只编一个，每条路线用独立源码树 |
| 界面重做 | 用 WPF 手工还原 Miuix 的圆角卡片和浅色层次 |

## 工作台里有什么

![总览页：设备门禁、真实内核身份、Root 与模块状态](/img/posts/lvdao-toolbox/overview.webp)

总览页把三件事放在第一屏：门禁是否通过、当前内核到底是不是自己编的、Root 和模块是什么状态。设备信息里的序列号已经遮掉。

### 核心入口

| 入口 | 作用 |
|---|---|
| 总览 | 门禁、真实内核身份、Root / 模块、最近产物 |
| 设备 | 设备信息、快捷重启、更多重启指令、工具自检；自检只要求存在可用 WSL，不再绑定某个发行版名称 |
| 内核工坊 | 选脚本目录，启动原 `build-wizard.ps1`，刷新或打开产物目录 |
| 刷入与救砖 | 选 boot、备份、刷入、刷后自检、救回原厂 boot |
| 可视刷写 | 分区表、分区备份 / 刷写、OFP / OTA / payload 解包、欧加线刷计划 |
| 文件传输 | 直接调用本机 adb，列目录、拉取、推送 |
| 精选工具 / 精选项目 | 常用外部工具和项目的快捷入口 |
| 文档 | 只索引你自己选择的本地 Markdown 目录 |
| 设置 | 工程根目录、编译脚本目录、产物目录、固件目录、原厂镜像目录、门禁版本 |
| 驱动与连接 | ADB / Fastboot 驱动与连接状态 |

## 四个关键设计

### 编译交回原脚本，工具箱不代管配置

内核工坊不再在工具箱里勾选功能开关，也不生成 `config.local.sh`。确认页只要求选择包含 `build-wizard.ps1` 的 `release\build` 目录和产物目录。进入工坊后点「启动可视化编译」，工具箱用 PowerShell 在新的控制台窗口运行原脚本：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-wizard.ps1
```

管理器、功能开关、源码同步、签名、清理编译和 dry-run 都在 `build-wizard.ps1` 及其调用的 `wizard.sh` 里完成。工具箱不读取或修改 `config.sh`，不传 `--manager` / `--config` / `--dry-run`，也不接管编译进程的输出。编译在独立窗口里跑，关掉工具箱不会中止它。

### 三条管理器路线，交给原脚本选择

BakaSU、SukiSU Nova、FinaSU 都会占用内核树里的 `drivers/kernelsu`，命名空间互斥。可视化脚本会在构建前让你选路线，一次只编一个：

| 原脚本里的管理路线 | 实际交给 `build.sh` 的参数 | 说明 |
|---|---|---|
| BakaSU | `--manager bakasu` | 使用 BakaSU 驱动；是否启用 SUSFS 以及 hook 后端由原向导和 `config.sh` 决定 |
| SukiSU Nova | `--manager sukisu` | 使用 `builtin-new` 与 dynamic manager |
| FinaSU | `--manager finasu` | 使用 FinaSU 驱动；SUSFS、hook 后端和内核兼容补丁以当前构建脚本为准 |

这些参数是用户在可视化向导里选完后，由原脚本自己传给 `build.sh` 的；工具箱不代选，也不传 `--manager`。管理器选择、源码同步和清理选项都由原脚本处理。如果复用同一棵源码树，先按管理器说明清理旧驱动，再挂新驱动。

### 门禁和内核身份分开

`/proc/version` 会被 SUSFS 的 `SPOOF_UNAME` 伪装，不能拿来判断“现在跑的是不是自己编的内核”。所以门禁只校验三项：

- 型号 `CPH2653`
- 代号 `sun`（读 `ro.product.board`）
- 固件 `CPH2653_17.0.0.102`

内核身份则另外取证：`kallsyms` 里的 Re-Kernel / ReKernel-X 相关符号、`/proc/config.gz` 的关键配置、`/proc/hmbird_sched`、zram 算法，以及 `boot_a` 的回读哈希。门禁失败就禁止写入；身份不明确只警告，要求二次确认。

![刷入与救砖：门禁、备份、刷入、自检和刷前体检](/img/posts/lvdao-toolbox/flash.webp)

### 界面是 Miuix 风格，但不是官方库

Miuix 官方是 Compose Multiplatform 的控件库，WPF 引用不了。这里用 `LvdaoTheme.xaml` 手工还原了首版实际会用到的部分：大圆角卡片、分段控件、开关、滑块、输入框、下拉、标签页和列表项。配色取自猫羽雫的蓝发、深蓝蝴蝶结和猫耳黑，不是紫色。

![可视刷写：分区表、分区备份和刷写入口](/img/posts/lvdao-toolbox/visual-flash.webp)

## 构建与产物

工坊不再接管编译输出，但构建完成后仍可点「刷新产物」重新扫描产物目录，或点「打开产物目录」直接跳过去。产物目录在确认页选择，默认不填任何路径。产物列表能识别顶层目录，也会扫描 `staging\` 子目录里的构建结果。

## 已知限制

+++primary  展开：已知限制

- 明文 keystore 密码按本机自用保留，不上传，也不做额外加密。
- `刷入与救砖` 依赖工程根目录下的 `release\flash\flash.ps1`。
- 内核工坊只负责启动 `build-wizard.ps1`；编译流程和参数以原脚本为准，工具箱不读取或修改 `config.sh`。
- `可视刷写` 用工作台内置的 adb / fastboot 流程，不会自动清 userdata。
- boot 解析只读文件头和 AVB 页脚，不做解包或重签名。
- 文档页只索引你选择的本地 Markdown 目录，仓库不附带文档。
- 完整性自检里的模块名按本机实际目录匹配，换设备要调整。
- 公开仓库只含源码。`KernelPatch/`、`LKM_Patch/`、`QSaharaServer.exe`、`fh_loader.exe`、随包驱动和发布产物都不在仓库里，缺文件时对应功能会提示缺失，不影响其他页面。

刷机、改内核、写分区都有变砖风险。先备份，确认型号和固件，再动手。

+++

## 使用教程

+++primary 展开：从构建到刷入的最短路径

这一节只写最短路径。更细的源码和脚本以仓库为准；仓库目前只有 README 和源码，没有单独的教程文档，所以这里把关键步骤补齐。

**1. 准备环境**

- Windows + .NET 8 SDK
- 按 [oneplus13-a17-kernel-docs](https://github.com/lvdao222/oneplus13-a17-kernel-docs) 准备好自己的内核源码、补丁、toolchain，以及包含 `build-wizard.ps1` 的 `release\build` 目录
- WSL、ADB / Fastboot、固件镜像和签名配置等外部依赖按需准备；工具箱只负责启动原脚本，不替你搭环境

**2. 构建并启动**

```powershell
$env:PATH="$env:LOCALAPPDATA\Microsoft\dotnet;$env:PATH"
dotnet build 'VioletToolBox\SmartTool.csproj' -c Debug -v minimal
Start-Process 'VioletToolBox\bin\Debug\net8.0-windows\win-x64\LvdaoTool.exe'
```

工作台启动时会设置 `LVDAO_LOCAL_NO_UPDATE=1`，避免旧版工具拉起更新程序。

**3. 首次运行先填设置**

按顺序选：

1. 工程根目录；
2. 编译脚本目录（包含 `build-wizard.ps1` 的 `release\build`）；
3. 产物目录（通常是 `release\out`）；
4. 固件目录、内核原厂镜像目录；
5. 门禁 OOS 版本（这台机器是 `CPH2653_17.0.0.102`）。

选完点“检查目录”，确认能找到 `build-wizard.ps1`，再进入工坊。这些设置只写进 `%LOCALAPPDATA%\LvdaoToolBox\settings.json`。

**4. 启动可视化编译**

点「启动可视化编译」，工具箱会在新的控制台窗口运行原脚本。管理器选择、功能开关、源码同步、签名、清理编译和 dry-run 都在这个窗口里完成；先确认脚本打印的计划没问题，再开始真正编译。

编译期间工具箱可以关掉，不会中止脚本。编译结束后回到工坊点「刷新产物」或「打开产物目录」。

**5. 刷入前先备份**

编译完成后，产物区会列出 `Image`、`boot-*.img`、AK3 zip 和校验和。进入“刷入与救砖”：

1. 选 boot 镜像；
2. 点“备份当前 boot”；
3. 确认门禁通过；
4. 再点“刷入 boot”。

刷完点“刷后自检”，核对内核身份、Root、功能和分区哈希。如果开不了机，用“救砖：刷回原厂 boot”把备份写回去。

**6. 常见问题**

| 现象 | 先查什么 |
|---|---|
| 门禁不通过 | 型号、`ro.product.board`、固件版本是否三项都对 |
| 设备掉线 | 点“重连设备”，会执行 `adb reconnect offline` |
| 编译脚本找不到 | 编译脚本目录是否指向包含 `build-wizard.ps1` 的 `release\build` |
| 管理器驱动冲突 | 原脚本里切换管理器时是否按提示清理旧驱动；不要在同一源码树混装多个管理器 |
| 刷入按钮不可用 | 是否先备份、门禁是否通过、目标分区是否存在 |
| 文档页是空的 | 设置里是否选了本地 Markdown 目录 |

+++

## 上游与许可

+++primary  展开：公开仓库、上游与许可

- 本 fork 的公开源码：[lvdao222/Lvdao-Tool](https://github.com/lvdao222/Lvdao-Tool)
- 上游项目：[Smart-Paocai/VioletToolBox](https://github.com/Smart-Paocai/VioletToolBox)
- 内核编译文档：[lvdao222/oneplus13-a17-kernel-docs](https://github.com/lvdao222/oneplus13-a17-kernel-docs)

公开仓库只含源码。完整绿色版包含随包驱动、`KernelPatch/`、`LKM_Patch/` 和发布产物，属于私人完整版，不对外分发。

整体沿用上游的 **GNU GPL-3.0**。`VioletToolBox/` 下部分旧版代码（如 `oujiaflash.cs`、`OppoOfpExtractor.cs`）来自上游，版权归原作者 Smart-Paocai 及贡献者。本 fork 的修改同样以 GPL-3.0 发布；分发二进制时必须同时提供对应源码。

+++
