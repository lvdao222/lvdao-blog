---
title: 把 VioletToolBox 改成只服务一台 OnePlus 13 的本地工具箱
link: lvdao-toolbox
catalog: true
date: 2026-12-07 21:00:00
description: 上游 VioletToolBox 的本地 fork：保留 WPF 外壳，把入口收敛到内核构建、刷入与救砖，用配置覆盖层驱动原 build.sh。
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

## 为什么要 fork

上游功能很全，但大部分入口和这台设备无关。真正高频的只有三件事：编译内核、把 boot 刷进去、刷坏了能救回来。入口越多，误点的机会越大；刷机这件事，误点一次的成本可能是一块砖。

所以这次没有重写外壳，而是保留上游窗口，把侧栏换成自己的工作台。旧功能仍然留着，只是默认折叠起来。

| 改动 | 做法 |
|---|---|
| 入口收敛 | 侧栏只保留常用流程，旧版工具折叠 |
| 配置不直接改 | 生成 `config.local.sh` 覆盖层，原 `config.sh` 不动 |
| 门禁与身份分开 | 型号 / 代号 / 固件负责拦操作，内核身份单独取证 |
| 界面重做 | 用 WPF 手工还原 Miuix 的圆角卡片和浅色层次 |

## 工作台里有什么

![总览页：设备门禁、真实内核身份、Root 与模块状态](/img/posts/lvdao-toolbox/overview.webp)

总览页把三件事放在第一屏：门禁是否通过、当前内核到底是不是自己编的、Root 和模块是什么状态。设备信息里的序列号已经遮掉。

### 六个核心入口

| 入口 | 作用 |
|---|---|
| 总览 | 门禁、真实内核身份、Root / 模块、最近产物 |
| 内核工坊 | 勾选功能，生成配置覆盖层，驱动原 `build.sh` |
| 刷入与救砖 | 选 boot、备份、刷入、刷后自检、救回原厂 boot |
| 可视刷写 | 分区表、分区备份 / 刷写、OFP / OTA / payload 解包 |
| 文件传输 | 直接调用本机 adb，列目录、拉取、推送 |
| 设置 | 工程根目录、构建目录、产物目录、WSL 发行版 |

另外还有设备、精选工具、精选项目、文档、驱动与连接几个辅助页。它们不抢主流程，需要时再进。

![内核工坊：功能开关、构建参数和产物区](/img/posts/lvdao-toolbox/kernel.webp)

## 三个关键设计

### 配置覆盖层，而不是改原配置

内核工坊不直接改 `config.sh`。它把勾选项写成 `config.local.sh`，先 `source` 原配置，再覆盖本次改动的变量，最后执行：

```bash
bash build.sh --config config.local.sh
```

这样源码锁、并发、ZRAM、签名这些原参数都还在，UI 也不会和脚本行为分叉。`--dry-run` 只打印计划，不编译。

### 门禁和内核身份分开

`/proc/version` 会被 SUSFS 的 `SPOOF_UNAME` 伪装，不能拿来判断“现在跑的是不是自己编的内核”。所以门禁只校验三项：

- 型号 `CPH2653`
- 代号 `sun`（读 `ro.product.board`）
- 固件 `CPH2653_17.0.0.102`

内核身份则另外取证：`kallsyms` 里的 Re-Kernel 符号、`/proc/config.gz` 的关键配置、`/proc/hmbird_sched`、zram 算法，以及 `boot_a` 的回读哈希。门禁失败就禁止写入；身份不明确只警告，要求二次确认。

![刷入与救砖：门禁、备份、刷入、自检和刷前体检](/img/posts/lvdao-toolbox/flash.webp)

### 界面是 Miuix 风格，但不是官方库

Miuix 官方是 Compose Multiplatform 的控件库，WPF 引用不了。这里用 `LvdaoTheme.xaml` 手工还原了首版实际会用到的部分：大圆角卡片、分段控件、开关、滑块、输入框、下拉、标签页和列表项。配色取自猫羽雫的蓝发、深蓝蝴蝶结和猫耳黑，不是紫色。

![可视刷写：分区表、分区备份和刷写入口](/img/posts/lvdao-toolbox/visual-flash.webp)

## 已知限制

+++primary  展开：已知限制

- 明文 keystore 密码按本机自用保留，不上传，也不做额外加密。
- `刷入与救砖` 依赖工程根目录下的 `release\flash\flash.ps1`。
- `可视刷写` 用工作台内置的 adb / fastboot 流程，不会自动清 userdata。
- boot 解析只读文件头和 AVB 页脚，不做解包或重签名。
- 文档页只索引你选择的本地 Markdown 目录，仓库不附带文档。
- 完整性自检里的模块名按本机实际目录匹配，换设备要调整。

刷机、改内核、写分区都有变砖风险。先备份，确认型号和固件，再动手。

+++

## 使用教程

+++primary 展开：从构建到刷入的最短路径

这一节只写最短路径。更细的源码和脚本以仓库为准；仓库目前只有 README 和源码，没有单独的教程文档，所以这里把关键步骤补齐。

**1. 准备环境**

- Windows + .NET 8 SDK
- WSL2，以及一个能跑 `bash` 的发行版（本机用的是 Ubuntu 24.04）
- 已按 [oneplus13-a17-kernel-docs](https://github.com/lvdao222/oneplus13-a17-kernel-docs) 拉好 OnePlusOSS 内核源码、打好补丁、备好 toolchain
- 工程根目录下已有 `release\build\build.sh`、`release\build\config.sh` 和 `release\flash\flash.ps1`

**2. 构建并启动**

```powershell
$env:PATH="$env:LOCALAPPDATA\Microsoft\dotnet;$env:PATH"
dotnet build 'VioletToolBox\SmartTool.csproj' -c Debug -v minimal
Start-Process 'VioletToolBox\bin\Debug\net8.0-windows\win-x64\VioletToolBox.exe'
```

工作台启动时会设置 `LVDAO_LOCAL_NO_UPDATE=1`，避免旧版工具拉起更新程序。

**3. 在内核工坊里选目录**

第一次进入会先显示确认页。按顺序选：

1. 工程根目录；
2. 构建脚本目录（通常是 `release\build`）；
3. 产物目录（通常是 `release\out`）；
4. WSL 发行版。

选完点“检查目录”，确认 `build.sh` 和 `config.sh` 都能找到，再进入工坊。

**4. 勾选功能，先 dry-run**

功能开关按需勾选：BBG、NETFILTER、CCM、UNICODE、HMBIRD、DroidSpaces、SUSFS、Re-Kernel、ZRAM 算法。构建参数里填内核后缀、构建时间、署名和并发数。

先点“生成配置覆盖”，再点“dry-run 预览”。确认打印出来的命令和路径都对，再点“开始编译”。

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
| 编译脚本找不到 | 构建脚本目录是否指向 `release\build` |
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
