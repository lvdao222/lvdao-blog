---
title: Chopin 内核构建器：给 4.14 老树套一层 GitHub Actions
link: kernel-chopin-builder
catalog: true
date: 2026-12-14 21:00:00
description: 保留 weak-sudo/kernel_mt6893 的工作流，把内核源码改成运行时从 Hwhmi/kernel_xiaomi_mt6891chopin 拉取；支持三种管理器、SUSFS、Re:Kernel、KPatch-Next、NoMount 和扩展 NETFILTER。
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

这个仓库只放工作流和构建工具，不放内核源码。每次跑 Actions 时，才把 [Hwhmi/kernel_xiaomi_mt6891chopin](https://github.com/Hwhmi/kernel_xiaomi_mt6891chopin) 的指定 ref 浅克隆进来，再把构建脚本、补丁和配置片段覆盖到源码树里。

工作流本身沿用 [weak-sudo/kernel_mt6893](https://github.com/weak-sudo/kernel_mt6893) 的思路，改成了 chopin（mt6891）这套 4.14 厂商树能用的版本。

## 为什么把源码拆出去

内核源码体积大，更新频繁，和构建脚本的节奏完全不是一回事。把两者绑在一个仓库里，每次改一行配置都要带着整棵树走；分开之后，工作流仓库可以很小，源码只认上游 ref。

每次构建实际发生的事：

1. 检出本仓库，只拿工作流和构建工具。
2. 浅克隆 `Hwhmi/kernel_xiaomi_mt6891chopin` 的指定 ref（默认 `chopin_16`）到 `$GITHUB_WORKSPACE/kernel`，并初始化子模块（BakaSU）。
3. 把本仓库的 `scripts/*.sh`、`patches/` 和 `arch/arm64/configs/*.config` 覆盖到源码树。
4. 在 `kernel/` 里执行 `build-chopin-family.sh` 或 `build-with-features.sh`。

defconfig、驱动、Binder 这些内核代码始终来自 fork，构建器只负责往上叠功能。

## 两个工作流

| 工作流 | 用途 | 产物 |
|---|---|---|
| `chopin-ares-kernel.yml` | 基础构建：`stock` / `bakasu` / `sukisu` / `finasu`，独立 SUSFS 开关，可选 Droidspaces / NoMount / 扩展 NETFILTER | `Image.gz-dtb` |
| `build-kernel-features.yml` | 完整构建：Re:Kernel、KPatch-Next（含 KPM 嵌入）、NoMount、AnyKernel3 打包 | 发布到 `latest-ak3` release |

基础构建适合先确认源码和配置能不能过；完整构建再把 Re:Kernel、KPM 和 AK3 打包一起带上。

## 管理器路线

一次构建只能选一个管理器，因为三套驱动都会占用 `drivers/kernelsu` 和 `CONFIG_KSU` 命名空间。

| `manager` | 驱动 | SUSFS 配置 |
|---|---|---|
| `bakasu` | fork 内置 BakaSU 子模块 | `CONFIG_KSU_SUSFS=y`；关闭时走 manual hook |
| `sukisu` | `SukiSU-Nova/SukiSU-Nova` `builtin-new` | `CONFIG_KSU_SUSFS=y` + `KSU_SUSFS_INLINE_HOOK=y`；关闭 SUSFS 时用 `KSU_TAMPER_SYSCALL_TABLE=y` |
| `finasu` | `LyraVoid/FinaSU` | `CONFIG_KSU_SUSFS=y` + `KSU_HOOK_TRACEPOINT=y`；需要 5.7+ SELinux policy API |

多管理器支持走各自管理器自己的机制：BakaSU 的 `KSU_MULTI_MANAGER_SUPPORT`、SukiSU 的 dynamic manager、FinaSU 的 `KSU_DYNAMIC_MANAGER`，默认都开着。

有两个和 4.14 有关的限制：

- **KPM**：SukiSU-Nova 的内置 KPM 只在 5.10+ 编译，这棵树会强制 `CONFIG_KPM=n`。KPM 统一由 `integrations` 里的 `kpatch`（KPatch-Next）提供；没勾 kpatch 时，sukisu 只会在日志里告警。
- **FinaSU**：v2.0.2 的 SELinux 代码用了 `struct selinux_policy`、`selinux_state.policy_mutex`、`status_page` 等 5.7+ API，而 4.14 厂商树还是旧的 `selinux_ss` 布局。`manager=finasu` 会在准备阶段快速失败，不会产出一个管理器不可用的内核。

## 输入项

+++primary 展开：工作流输入说明

| 输入 | 说明 |
|---|---|
| `device` | `chopin`（mt6891）。`ares` 只在源码提供 `ares_defconfig` 时可构建。 |
| `manager` | `stock`（无 root）/ `bakasu` / `sukisu` / `finasu`，一次选一个。 |
| `susfs` | 是否启用 SUSFS，默认开；`stock` 忽略该开关。 |
| `integrations` | `rekernel`、`kpatch` 或两者。 |
| `droidspaces` | 合并 `droidspaces.config` 片段。 |
| `nomount` | 按官方非 GKI 方式把 NoMount 以 built-in 集成到 `fs/nomount`，默认开启。 |
| `netfilter` | 合并 `netfilter.config`，默认开启。 |
| `nomount_ref` | NoMount 分支 / 标签，留空使用 `v2.3.1`。 |
| `sukisu_ref` | SukiSU-Nova 分支 / 提交，留空使用锁定的 `builtin-new` 提交。 |
| `finasu_ref` | FinaSU 分支 / 标签，留空使用 `v2.0.2`。 |
| `manager_sign_size/hash` | 覆盖管理器证书大小 / SHA-256；FinaSU 默认从对应 release APK 自动解析。 |
| `kernel_ref` | 源码分支 / 标签，留空使用 `chopin_16`。 |
| `localversion` | 自定义内核名后缀。 |

+++

## 扩展 NETFILTER

`netfilter=true` 时，会在原厂已经启用的 iptables / conntrack / NAT / TPROXY 之上补齐：

- nf_tables（`CONFIG_NF_TABLES` 及 IPv4 / IPv6 / inet / netdev / bridge 表）
- ipset（全部 bitmap / hash / list 集合类型及 `NETFILTER_XT_SET`）
- ebtables（`BRIDGE_NF_EBTABLES` 及 broute / filter / nat 表、常用匹配与目标）
- 桥接 netfilter（`BRIDGE_NETFILTER`，用于热点 / 桥接防火墙）
- IPv6 NAT / masquerade / NPT
- 常用 xtables 扩展：addrtype、connbytes、connlabel、recent、sctp、dccp、cpu、devgroup、dscp、ipcomp、nfacct、osf、rateest、realm、physdev，以及 audit / checksum / log / notrack / tee / tcpoptstrip 等 target

这套配置主要是给热点、透明代理和容器网络用的。不勾也能正常构建，只是少了这些表。

## NoMount

NoMount 是 VFS 路径重定向框架。chopin 是 4.14 非 GKI 内核，所以按官方 `kernel/README.md` 的 “Automatic Built-in Integration” 方式集成：

1. `scripts/prepare-nomount.sh` 拉取指定 ref 的 `kernel/setup.sh` 并执行；脚本会克隆源码到 `kernel/NoMount`，建立 `fs/nomount` 符号链接，并写入 `fs/Makefile` / `fs/Kconfig`。
2. 构建设置 `CONFIG_NOMOUNT=y`（`select KEYS`），由 `fs/nomount` 参与内核编译。
3. 用户态仍然用 NoMount 官方 Metamodule + `nm` 命令管理规则，内核只提供 VFS 支持。

## 几个容易踩的点

- fork 的 `chopin_defconfig` 默认启用 BakaSU + SUSFS。`stock` 模式会在构建时剥离 `CONFIG_KSU` 并重新 `olddefconfig`。
- fork 已内置 BakaSU 子模块（`drivers/kernelsu` → `BakaSU/kernel`），构建时直接复用；只有源码没有内置 BakaSU 时，`prepare-bakasu.sh` 才回退到上游拉取 + SUSFS 补丁。
- `bakasu_ref` 在复用 fork 内置 BakaSU 时不生效，会保持 fork 锁定的子模块提交。
- `ares` 属于 mt6893，这个 fork 没有对应 defconfig，脚本会立即报错并给出提示，不会硬编一个不存在的目标。

## 怎么跑

在 GitHub 仓库的 Actions 页面选一个工作流，点 `Run workflow`，填 `manager`、`kernel_ref` 和需要功能对应的输入，然后运行。

第一次建议先用 `manager=stock`、`susfs=false` 跑一遍基础构建，确认源码能拉下来、defconfig 能生成、`Image.gz-dtb` 能产出。确认链路通了，再逐个加 SUSFS、Re:Kernel、KPatch 和 NoMount。

构建日志里重点看三处：

1. 源码浅克隆和子模块初始化有没有成功；
2. `prepare-*.sh` 有没有把补丁和配置片段覆盖进 `kernel/`；
3. `olddefconfig` 之后，关键 `CONFIG_*` 是否符合预期。

内核构建不是点一下就一定出包。先把基础路线跑通，再往上叠功能，排错会轻松很多。
