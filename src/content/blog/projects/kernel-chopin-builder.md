---
title: Chopin 内核构建器：按管理器拆分支，统一回到公开 Linux 4.14
link: kernel-chopin-builder
catalog: true
date: 2026-12-14 21:00:00
updated: 2026-12-27 12:00:00
history:
  - date: 2026-12-27 12:00:00
    note: 三条 workflow 分支统一回到公开 Chopin 4.14.357；BakaSU、SukiSU Nova、FinaSU 各自解析最新可用管理器 CI，修正驱动来源、SUSFS 策略与 4.14 兼容补丁。
  - date: 2026-12-26 18:00:00
    note: 按管理器拆成 workflow/bakasu、workflow/finasu、workflow/sukisu-nova 分支，内核固定到 Chopin 4.19；FinaSU 分支补上 legacy SELinux Hide、SUSFS v2.4.0 与旧内核兼容处理。
  - date: 2026-12-17 06:50:00
    note: FinaSU 升到 v2.0.6 并自动应用 4.14 兼容补丁；基础工作流改名为 chopin-kernel.yml，移除 ares 支持。
description: 仓库按 BakaSU、SukiSU Nova、FinaSU 拆成独立分支，统一固定到公开 Chopin 4.14.357；每条分支各自解析最新可用管理器 CI，并分别处理驱动、SUSFS 与兼容补丁。
cover: /img/covers/g05.webp
tags:
  - Android
  - 内核
  - GitHub Actions
  - chopin
categories:
  - 项目
---

仓库：[lvdao222/kernel_chopin_builder](https://github.com/lvdao222/kernel_chopin_builder)

这个仓库只放工作流、补丁和构建工具，不放完整内核源码。每次跑 Actions 时，才浅克隆固定提交的内核树，再把脚本、补丁和配置片段叠上去。

它最早给旧 4.14 厂商树套构建流程，后来改成 `stock / bakasu / sukisu / finasu` 共用一个管理器下拉框，再拆成三个独立分支并把内核迁到 4.19。12 月 27 日的调整把三条分支统一切回公开的 Hwhmi 4.14.357；分支仍然按管理器拆开，但内核基线不再分成两套。

## 这次更新了什么

这一轮不是再增加一个管理器开关，而是撤掉 4.19 实验基线，同时保留各分支对最新管理器 CI 的自动解析。

| 改动 | 现在怎么做 |
|---|---|
| 回到公开 4.14 内核 | `workflow/bakasu`、`workflow/sukisu-nova`、`workflow/finasu` 都固定到 Hwhmi 的 Linux 4.14.357 提交 `2e4661646a635ef03ad6786ac892c6aa3eff168e` |
| 管理器 CI 自动解析 | 每条分支只查自己对应的上游，要求管理器任务成功且产物有效；`manager_hash` 留空就选最新可用构建 |
| 驱动与 APK 对得上 | BakaSU 和 FinaSU 用同一次 CI 的提交配置内核、下载 APK；SukiSU Nova 在开关 SUSFS 时分别锁定 `builtin-new` 或 main 驱动 |
| 4.14 兼容处理 | SUSFS v2.4 直接使用 Hwhmi 树里的实现；FinaSU 额外应用旧 SELinux、旧 syscall、内存与路径隐藏兼容补丁 |
| 保留独立轮询入口 | 仍是三个 `workflow/*` 分支、两套手动工作流，不在 `main` 上编译 |

## 为什么继续按管理器拆分支

BakaSU、SukiSU Nova、FinaSU 都要占用内核树里的 `drivers/kernelsu` 和 `CONFIG_KSU` 命名空间，一次构建只能接入一个驱动。把它们塞回同一份工作流，只会重新制造三类冲突：

- 上游 CI 名称、artifact 和接口不同；
- 管理器 APK 与驱动的获取方式不同；
- SUSFS hook、兼容补丁和配置约束不同。

所以现在仍然是“一条分支只回答一个问题”：这个管理器配固定的 Chopin 4.14 树，能不能编出来。

| 分支 | 管理器 | 上游管理器来源 |
|---|---|---|
| `workflow/bakasu` | BakaSU | BakaSU `main` 的 `Manager CI` |
| `workflow/sukisu-nova` | SukiSU Nova | Codeberg `zako_nya/SukiSU` 的 `manager-ci` 滚动发布 |
| `workflow/finasu` | FinaSU | FinaSU `master` 的 `Build Manager` |

三条分支可以用 `kernel_ref` 覆盖默认内核提交，也可以手动指定管理器提交哈希；区别在于各上游能不能回查旧构建，以及驱动的选择方式。

## 三条分支分别做什么

### BakaSU：驱动替换成同次 CI 提交

`workflow/bakasu` 分页检查 BakaSU `main` 已完成的 push 运行，要求 `repack-manager (release, mobile)` 成功，并且 `Manager-release` artifact 尚未过期。上游无关任务失败时，只要管理器任务和产物有效，构建器仍会接受这次运行。

拿到提交后，它不再优先使用 Hwhmi 树里自带的旧 BakaSU 子模块，而是拉取同一个 CI 提交并替换 `drivers/kernelsu`，再通过 `patches/bakasu-susfs-v2.4.0.patch` 应用旧内核兼容修改。补丁不能干净应用时直接失败，不会拿旧驱动硬配新 APK。

SUSFS 默认开启，使用 `CONFIG_KSU_SUSFS=y`；关闭后改用 BakaSU manual hooks。下载私有 artifact 需要给构建仓库配置有 `Baka-SU/BakaSU` Actions 读取权限的 `MANAGER_GITHUB_TOKEN`。

### SukiSU Nova：滚动发布只校验当前构建

`workflow/sukisu-nova` 从 Codeberg 的 `manager-ci` 发布读取当前 main 构建号、提交、运行号和 `arm64-v8a-release.apk`，同时校验发布里的 branch 元数据与 SHA-256。

驱动分两条路线：

- 开启 SUSFS：在构建时动态解析并锁定最新的 `builtin-new` 提交，使用 SUSFS Inline hooks，避免准备和编译阶段拿到两个不同的分支头。
- 关闭 SUSFS：使用 Manager CI 返回的 main 提交作为驱动，并启用 `KSU_TAMPER_SYSCALL_TABLE`。

滚动发布不保存旧构建映射，所以这里的 `manager_hash` 只能校验当前发布是否对应指定提交，不能像 BakaSU 和 FinaSU 那样回查旧 CI。SukiSU 内置 KPM 需要 Linux 5.10+，在 4.14 上会强制关闭；需要 KPM 时改走完整工作流里的 KPatch-Next。

### FinaSU：兼容补丁最多，SUSFS 不能关

`workflow/finasu` 只查 FinaSU `master` 的 `Build Manager`。候选必须同时满足 `build-manager` 与 `repack-manager` 成功、`manager` artifact 未过期且里面包含 `*-release.apk`。工作流把 APK 和证书绑定到同一次 CI，直接从 APK 提取 `KSU_EXPECTED_SIZE/HASH`，不依赖可能被删除的 GitHub Release。

当前 FinaSU 上游面向更新的内核，准备脚本会按需给 4.14 树应用四组兼容修改：

```text
patches/finasu-4.14-legacy-selinux.patch
patches/finasu-pre-5.10-patch-memory.patch
patches/finasu-pre-5.10-susfs-compat.patch
patches/finasu-pre-5.6-path-hide.patch
```

这些补丁处理旧 SELinux policy API、pre-4.17 syscall ABI、旧 fsnotify、页表与内存刷新、nofault 用户拷贝和旧 SUSFS 调用点。`path_hide` 在缺少 `openat2` 的旧内核上由 FinaSU 自带 stub 报告为不支持。

移植过来的 BakaSU legacy SELinux Hide 不是无条件启用。准备脚本只对 `patches/finasu-bakasu-selinux-hide-4.14.allowlist` 中的 FinaSU 提交尝试应用，结果写入 `selinux_hide`；其他提交继续普通构建并记录 `unavailable`。

Hwhmi 4.14 源码已经带 SUSFS v2.4，因此不再叠加 4.19 的 SUSFS 补丁。FinaSU 在 4.14 上必须开启 SUSFS 并使用 Inline hooks，工作流默认值也是 `susfs=true`。下载私有 artifact 同样需要具备 `LyraVoid/FinaSU` Actions 读取权限的 `MANAGER_GITHUB_TOKEN`。

## 一次构建发生了什么

三条分支的骨架一致，差别集中在管理器准备阶段：

1. 检出对应 `workflow/*` 分支里的工作流、脚本和补丁。
2. 按分支解析管理器上游，下载 APK，并锁定驱动提交；需要证书时从同一个 APK 提取。
3. 拉取固定的 Hwhmi Chopin 4.14.357 提交并初始化子模块。
4. 替换内核树里的 KSU 驱动，按管理器应用兼容补丁。
5. 合并 SUSFS、NoMount、Droidspaces、NETFILTER 和可选增强功能配置。
6. 编译、检查产物配置，写入 `build-info.txt` 与校验和。

构建器负责固定版本、补丁顺序、配置门禁和产物说明；完整内核源码仍然来自独立仓库。

## 两个工作流

每个管理器分支都保留两套只能手动 `workflow_dispatch` 的入口。

| 工作流 | 用途 | 主要产物 |
|---|---|---|
| `chopin-kernel.yml` | 先验证驱动、配置和基础功能能不能过 | `Image.gz-dtb`、`.config`、`build-info.txt`、`checksums.txt`、构建日志、同次 CI 的管理器 APK |
| `build-kernel-features.yml` | 叠加 Re:Kernel、KPatch-Next / KPM，并生成 AnyKernel3 | AnyKernel3 zip、完整日志、配置、诊断信息和发布包 |

基础工作流适合判断问题出在管理器、内核还是附加功能；完整工作流适合出可以直接刷入的 AK3。每次完整构建成功后，新的 AK3 会更新仓库的 `latest-ak3` Release。

## 常用输入

三个分支的附加功能输入基本一致，管理器和 SUSFS 需要分开看。

| 输入 | 默认值 | 说明 |
|---|---|---|
| `manager_hash` | 空 | 留空取最新可用构建；BakaSU 查 main CI，FinaSU 查 master CI，SukiSU 只校验当前滚动发布 |
| `susfs` | `true` | 三条分支默认都开启；FinaSU 在 4.14 上关闭会直接失败 |
| `kernel_ref` | 空 | 留空固定到 Hwhmi 4.14.357；可指定其他分支、标签或提交 |
| `nomount` | `true` | 按非 GKI built-in 方式集成；版本默认 `v2.3.1` |
| `netfilter` | `true` | 合入 nftables、桥接过滤、IPv6 NAT 和常用 xt 扩展 |
| `droidspaces` | `false` | 是否合并 Droidspaces-OSS 配置 |
| `integrations` | `rekernel+kpatch` | 完整工作流可选 `rekernel`、`kpatch` 或两者都开 |
| `kpms` | 空 | 要嵌入镜像的 KPM 名称，逗号分隔 |
| `strict_warnings` | `false` | 是否把编译警告当作错误 |
| `localversion` | 空 | 自定义内核版本后缀 |

这里没有 `manager` 输入：选哪条分支，就已经决定本次构建接入哪个管理器。

## 产物里应该看什么

| 产物 | 用途 |
|---|---|
| `Image.gz-dtb` | 基础工作流直接编译出的内核 |
| `.config` | 确认 `CONFIG_KSU`、hook 后端、SUSFS 和各集成项是否真的生效 |
| `build-info.txt` | 核对管理器构建号、提交、CI 地址、驱动提交、内核提交、SUSFS 与兼容功能状态 |
| `checksums.txt` | 对内核、配置和构建信息做 SHA-256 / MD5 校验 |
| `chopin-AnyKernel3-*.zip` | 完整工作流打出的可刷入包；可继续检查 `anykernel.sh` 和管理器标识 |
| `latest-ak3` Release | 最近一次成功的完整构建 |

排查“管理器不认内核”时，先对齐 `build-info.txt` 里的管理器提交和驱动提交，再检查 AK3 的 `kernel.string`、镜像内版本字符串和证书信息。只改工作流名字或只换 APK，都可能留下不匹配的驱动。

## 几个容易踩的点

- 不要在 `main` 上点运行。那里只保留公共说明和手动入口占位，真正构建必须切到对应的 `workflow/*` 分支。
- 三条分支现在都回到 Linux 4.14.357，不再固定 `android_kernel_xiaomi_chopin-4.19`。
- `manager_hash` 的含义随分支变化。SukiSU 的滚动发布没有旧构建映射，只能用它核对当前 main 提交。
- BakaSU 和 FinaSU 的私有 CI artifact 需要 `MANAGER_GITHUB_TOKEN`；没有对应权限时不要绕过解析器硬配 Release。
- FinaSU 在 4.14 上关闭 SUSFS 不受支持；`path_hide` 也会明确报告不可用，不能把编译通过当成该功能可用。
- SukiSU 内置 KPM 在 4.14 上关闭，需要 KPM 时使用完整工作流里的 KPatch-Next。
- 当前验证边界是构建脚本、配置和打包，没有覆盖所有机型的真机运行时回归。刷入前先备份 boot，再确认能开机、Root 和管理器正常。

## 怎么跑

进入仓库的 Actions，先切到管理器分支：

1. BakaSU、SukiSU Nova、FinaSU 分别选择 `workflow/bakasu`、`workflow/sukisu-nova`、`workflow/finasu`。
2. 先跑 `chopin-kernel.yml`，保持默认输入，确认能拿到 `Image.gz-dtb`、`.config` 和 `build-info.txt`。
3. 需要直接刷入时，再跑 `build-kernel-features.yml`，选择 `integrations` 和可选的 `kpms`。
4. 下载后先读 `build-info.txt`，再核对 `.config` 与 AK3 包内标识，最后才进设备测试。

这套构建器仍是三条独立流水线，不是包办所有管理器的万能面板。代价是要切分支，换来的是每次构建的管理器、驱动、补丁和配置都能对得上。
