---
title: Chopin 内核构建器：按管理器拆分支，围绕 4.19 重做 FinaSU
link: kernel-chopin-builder
catalog: true
date: 2026-12-14 21:00:00
updated: 2026-12-26 18:00:00
history:
  - date: 2026-12-26 18:00:00
    note: 按管理器拆成 workflow/bakasu、workflow/finasu、workflow/sukisu-nova 分支，内核固定到 Chopin 4.19；FinaSU 分支补上 legacy SELinux Hide、SUSFS v2.4.0 与旧内核兼容处理。
  - date: 2026-12-17 06:50:00
    note: FinaSU 升到 v2.0.6 并自动应用 4.14 兼容补丁；基础工作流改名为 chopin-kernel.yml，移除 ares 支持。
description: 构建器已经从单工作流多管理器迁到按管理器拆分支；当前固定 Chopin 4.19 内核，FinaSU 分支解析最新可用 master CI，并补上 SELinux Hide、SUSFS v2.4.0 与旧内核兼容处理。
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

它最早是给旧 4.14 厂商树套一层构建流程，后来一度变成 `stock / bakasu / sukisu / finasu` 共用一个管理器下拉框。现在这两套做法都停了：仓库按管理器拆成独立分支，目标内核也换成了 [LvdaoST/android_kernel_xiaomi_chopin-4.19](https://github.com/LvdaoST/android_kernel_xiaomi_chopin-4.19)。

## 这次更新了什么

今天的大部分改动集中在 `workflow/finasu`，不是给旧的三合一工作流再加几个开关。

| 改动 | 现在怎么做 |
|---|---|
| 管理器彻底分家 | `workflow/bakasu`、`workflow/finasu`、`workflow/sukisu-nova` 各自保存完整工作流、脚本和补丁，不再共用一个 `manager` 输入 |
| 内核固定到 4.19 | 三个分支都固定到 `LvdaoST/android_kernel_xiaomi_chopin-4.19` 的同一个提交，不再从 4.14 fork 临时拉源码 |
| FinaSU 管理器解析 | 留空 `manager_hash` 时自动找 FinaSU `master` 上最近一次真正可用的 `Build Manager` CI |
| FinaSU 的 SELinux Hide | 移植 BakaSU 的 legacy 实现，只对通过编译验证并进入 allowlist 的 FinaSU 提交启用 |
| 4.19 兼容处理 | 补了用户拷贝、内存、fsnotify 等兼容点；对 4.19 不支持的 FinaSU `path_hide`，在准备阶段明确关闭而不是硬塞进编译 |
| SUSFS 变成可选项 | 固定内核本身不带 SUSFS，默认 `susfs=false`，让 FinaSU 走 tracepoint hook；需要时再叠加 4.19 的 SUSFS v2.4.0 补丁并切到 inline hook |

这里说的“可用”不是只看工作流有没有绿。当前解析器会要求 `build-manager` 和 `repack-manager` 两个 job 都成功，而且 `manager` artifact 还没过期；不满足这些条件，就不会拿一份不完整的上游 CI 来配内核。

## 为什么改成按管理器拆分支

BakaSU、SukiSU Nova、FinaSU 都要占用内核树里的 `drivers/kernelsu` 和 `CONFIG_KSU` 命名空间，一次构建只能接入一个驱动。以前把它们塞进同一份工作流，表面上只是多了一个下拉框，实际上每个管理器都在往同一组脚本里加自己的特例：

- 上游 CI 名字和 API 不同；
- 管理器证书的获取方式不同；
- SELinux Hide、SUSFS hook 后端和配置约束不同；
- 管理器更新节奏不同，一个分支改坏了很容易影响另外两条路线。

拆开以后，每个分支只回答一个问题：“这个管理器配这棵固定内核，能不能编出来？”

`main` 现在只保留公共说明和手动工作流的注册占位，不再负责实际编译。要出包，必须选对应管理器的分支。

| 分支 | 管理器 | 上游管理器 CI |
|---|---|---|
| `workflow/bakasu` | BakaSU | BakaSU `main` 的 `Manager CI` |
| `workflow/finasu` | FinaSU | FinaSU `master` 的 `Build Manager` |
| `workflow/sukisu-nova` | SukiSU Nova | Codeberg 上的 `manager-ci` |

这样就少了一个“本次到底编了谁”的状态变量。分支名、产物名、补丁集和 `build-info.txt` 从开始到结束都指向同一个管理器。

## FinaSU 分支现在做什么

`workflow/finasu` 只构建 Chopin（MT6891）的 FinaSU 内核。当前固定信息是：

```text
kernel: LvdaoST/android_kernel_xiaomi_chopin-4.19
commit: afdd1c16ad56462eea06bf944eeb8c63f77cb116
manager: LyraVoid/FinaSU
```

### 管理器版本从 CI 取，不从语义版本猜

FinaSU 管理器并不是简单下载一个最新 Release。构建开始时会先确定一次可用的上游 CI，再从同一次 CI 的 artifact 里取 APK，并从这份 APK 提取证书信息。

`manager_hash` 留空时，会自动找 `master` 上最近一次可用的 `Build Manager`；手动指定 7–40 位提交哈希时，这个哈希必须对应 `master` 上一次可用 CI。APK 和证书必须来自同一次 CI，不能拿旧包配新证书。

新旧判断也比较 APK 文件名里的 Android 构建号，不比较 tag 或语义版本。FinaSU 的版本字符串看起来更直观，但构建号才对应它实际上传的那次 CI。

这套解析需要仓库配置 `MANAGER_GITHUB_TOKEN`，并给 token 读取 `LyraVoid/FinaSU` Actions 的权限。工作流只手动触发，不会定时轮询上游。

### SELinux Hide 走编译验证过的 allowlist

4.19 这棵树用的是旧 SELinux policy 布局，不能直接吃 FinaSU 面向新内核的原生实现。构建器把 BakaSU 的 legacy SELinux Hide 移植了过来，但不是对所有 FinaSU 提交无条件打补丁。

`patches/finasu-bakasu-selinux-hide-4.14.allowlist` 记录已经通过本轮 Chopin 4.19 编译验证的提交，目前有：

```text
4a9b5d6a775c29c727e282f2fea658879f93d964
708bf72d7864dbcb3c20ff79f09b756e5ce587eb
```

命中 allowlist 时，产物会记录 `selinux_hide=bakasu-legacy`。没有命中的提交也不会被一票否决：普通内核构建继续跑，只在 `build-info.txt` 里标记 `selinux_hide=unavailable`。这样上游更新管理器后，可以先拿到基础构建结果，再决定要不要把新提交加入验证名单。

### 4.19 缺的 API 不再硬塞

旧内核移植最怕“补丁能打上，但语义不对”。这一轮遇到不支持的接口时，处理方式是明确降级或关闭：

- FinaSU 的 `path_hide` 假设了更新的内核接口。4.19 树里检测到对应文件时，准备脚本会应用兼容补丁把它关掉，避免留下一个能编译却无法工作的路径隐藏实现。
- 用户拷贝改用 4.19 已有的 nofault helper，不再把 4.14 的旧补丁原样带过来。
- SELinux Hide 只对 allowlist 内的提交启用，未知版本继续完成普通构建。
- `build-info.txt` 会记录管理器提交、构建号、CI 地址、内核提交和 `selinux_hide` 状态，排错时不靠猜。

### SUSFS 默认关闭，按需叠加

固定内核树本身不含 SUSFS，所以 FinaSU 分支的 `susfs` 默认值是 `false`。这个状态下 FinaSU 使用 tracepoint hook，NoMount、扩展 NETFILTER 等非 SUSFS 功能仍然可以单独开关。

需要 SUSFS 时，在完整工作流里打开 `susfs=true`。构建会先给 4.19 树应用 SUSFS v2.4.0 兼容补丁，再让 FinaSU 使用 inline hook，并检查 `CONFIG_KSU_SUSFS` 和对应功能项是否真的落进 `.config`。这不是只改一个 Kconfig 开关；补丁、hook 后端和驱动配置必须一起对上。

目前的验证边界仍然是编译、配置和打包。没有在真机上做完整运行时回归，因此 SUSFS、SELinux Hide、路径隐藏这些行为不能只凭“构建成功”就下结论。

## 一次构建发生了什么

基础构建的步骤可以概括成这条链：

1. 检出当前管理器分支的工作流、脚本和补丁。
2. 解析 FinaSU 上游 CI，下载同一次 CI 的 APK 并提取管理器证书。
3. 拉取固定提交的 `android_kernel_xiaomi_chopin-4.19`，初始化子模块。
4. 把构建脚本、补丁和配置片段覆盖到内核树，替换仓库里自带的 KSU 驱动。
5. 按输入准备 SUSFS、NoMount、Droidspaces、NETFILTER 等能力。
6. 合并配置并编译，最后校验产物配置，写入 `build-info.txt` 和校验和。

内核源码仍然不在构建器仓库里。构建器负责的是固定版本、补丁顺序、配置门禁和产物说明；源码本身来自独立 fork。

## 两个工作流

每个管理器分支都有两套入口，都只能手动 `workflow_dispatch`。

| 工作流 | 用途 | 主要产物 |
|---|---|---|
| `chopin-kernel.yml` | 先验证驱动、配置和基础功能能不能过 | `Image.gz-dtb`、`.config`、`build-info.txt`、`checksums.txt`、构建日志、同次 CI 的管理器 APK |
| `build-kernel-features.yml` | 叠加 Re:Kernel、KPatch-Next / KPM，并生成 AnyKernel3 | AnyKernel3 zip、完整日志、配置、诊断信息和发布包 |

基础工作流适合定位“是管理器和内核不兼容，还是附加功能把配置带坏了”；完整工作流适合出可以直接刷入的 AK3 包。每次完整构建成功后，新的 AK3 会更新仓库的 `latest-ak3` Release。

## FinaSU 的输入项

| 输入 | 默认值 | 说明 |
|---|---|---|
| `manager_hash` | 空 | FinaSU `master` CI 的 7–40 位提交哈希；留空表示自动选最近一次可用 CI |
| `susfs` | `false` | 是否叠加 4.19 的 SUSFS v2.4.0 补丁；关闭时使用 tracepoint hook |
| `nomount` | `true` | 以内置方式集成 NoMount；GKI 才用的可加载模块方案不在这里 |
| `nomount_ref` | 空 | 留空按脚本默认版本 `v2.3.1` 拉取 |
| `netfilter` | `true` | 合并扩展 NETFILTER 配置，补 nftables、桥接过滤、IPv6 NAT 和常用 xt 模块 |
| `droidspaces` | `false` | 是否合并 Droidspaces-OSS 容器支持配置 |
| `integrations` | `rekernel+kpatch` | 完整工作流可选 `rekernel`、`kpatch` 或两者都开 |
| `rekernel_ref` | 空 | 完整工作流使用的 Re:Kernel 版本；留空按脚本默认值 |
| `kpatch_ref` | 空 | KPatch-Next 的 ref；留空按脚本默认值 |
| `kpms` | 空 | 要嵌入镜像的 KPM 名称，逗号分隔 |
| `strict_warnings` | `false` | 是否把编译警告当作错误；第一次跑建议保持关闭 |
| `localversion` | 空 | 自定义内核版本后缀 |

这里不再有 `manager` 输入，因为分支已经决定了管理器。`susfs=false` 也不等于“功能残缺”：它只是固定的 FinaSU 4.19 默认组合，NoMount 和 NETFILTER 仍可正常工作。

## 产物里应该看什么

| 产物 | 用途 |
|---|---|
| `Image.gz-dtb` | 基础工作流直接编译出的内核 |
| `.config` | 确认 `CONFIG_KSU`、hook 后端、SUSFS 和各集成项是否真的生效 |
| `build-info.txt` | 一眼确认管理器提交、构建号、CI 地址、内核提交、功能开关和 `selinux_hide` |
| `checksums.txt` | 对内核、配置和构建信息做 SHA-256 / MD5 校验 |
| `chopin-AnyKernel3-*.zip` | 完整工作流打出的可刷入包；解压后还能检查 `anykernel.sh` 和镜像内的管理器标识 |
| `latest-ak3` Release | 最近一次成功的完整构建，不需要去 Actions 里翻 artifact |

排查“管理器不认内核”时，先看 AK3 里到底装了谁：`anykernel.sh` 的 `kernel.string`、`Image.gz-dtb` 里的管理器版本字符串、`build-info.txt` 的管理器提交和证书信息应该互相对得上。只看 Release 名字或安装后的管理器提示，很容易被旧包误导。

## 常用组合

| 目标 | 建议输入 |
|---|---|
| FinaSU 基础基线 | 默认值：`susfs=false`、`nomount=true`、`netfilter=true` |
| FinaSU + SUSFS | 打开 `susfs=true`，其余先保持默认 |
| FinaSU + Re:Kernel + KPatch | 完整工作流，`integrations=rekernel+kpatch` |
| 带指定 KPM 的 AK3 | 完整工作流，按需填写 `kpms` |
| 只验证一个变量 | 先跑基础工作流，再只改一个输入复测 |

## 几个容易踩的点

- 不要在 `main` 上点运行。那里只注册了手动入口，真正构建必须切到对应的 `workflow/*` 分支。
- `manager_hash` 是 FinaSU 上游 CI 提交，不是管理器 Release tag；留空才会自动解析。
- APK 和证书必须来自同一次 CI。只换 APK、不换证书，内核仍然不会认这个管理器。
- FinaSU 的 SELinux Hide 只对 allowlist 内的提交生效；看到 `selinux_hide=unavailable` 是预期的降级结果，不是构建脚本漏打补丁。
- 固定内核默认没有 SUSFS。打开 `susfs=true` 后要同时检查补丁、inline hook 和 `.config`，不能只确认 workflow 变绿。
- 真机上的隐藏效果无法由 CI 代替验证。先备份 boot，确认能开机、Root 和模块正常，再判断功能是否可用。

## 怎么跑

进入仓库的 Actions，先切到对应的管理器分支：

1. 想试 FinaSU，选择 `workflow/finasu`。
2. 先跑 `Build Chopin kernel (FinaSU)`，保持默认输入，确认能拿到 `Image.gz-dtb`、`.config` 和 `build-info.txt`。
3. 需要直接刷入时，再跑完整工作流，选择 `integrations` 和可选的 `kpms`。
4. 下载后先读 `build-info.txt`，再核对 `.config` 与 AK3 包内标识，最后才进设备测试。

这套构建器现在更像三条独立的小流水线，而不是一个包办所有管理器的万能面板。代价是要切分支，换来的是每次构建的身份、补丁和输入都能对得上。
