---
title: Chopin 内核构建器：给 4.14 老树套一层 GitHub Actions
link: kernel-chopin-builder
catalog: true
date: 2026-12-14 21:00:00
updated: 2026-12-17 06:50:00
description: 保留 weak-sudo/kernel_mt6893 的工作流，改为运行时从 Hwhmi/kernel_xiaomi_mt6891chopin 拉取内核源码；支持 stock / BakaSU / SukiSU Nova / FinaSU 四条路线，FinaSU v2.0.6 自动应用 4.14 兼容补丁，可叠 Re:Kernel、KPatch-Next、NoMount 和扩展 NETFILTER。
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

工作流本身沿用 [weak-sudo/kernel_mt6893](https://github.com/weak-sudo/kernel_mt6893) 的思路，改成了 chopin（MT6891）这套 4.14 厂商树能用的版本。

## 这次更新了什么

今天这轮主要补了 FinaSU 在 4.14 上的适配，同时把仓库收敛到只服务 chopin：

| 改动 | 现在怎么做 |
|---|---|
| FinaSU 4.14 兼容补丁 | 构建时自动应用 `patches/finasu-v2.0.6-4.14-legacy-selinux.patch`，处理旧 SELinux API、syscall ABI、fsnotify、seccomp、task work 等差异 |
| FinaSU 版本与证书 | `finasu_ref` 默认锁到 `v2.0.6`；管理器证书从对应 Release APK 自动解析，也可用 `manager_sign_size` / `manager_sign_hash` 覆盖 |
| 工作流改名 | 基础工作流改为 `.github/workflows/chopin-kernel.yml`，输入和产物汇总更清楚 |
| 移除 ares | 不再保留 ares 分支和设备选项，当前只构建 chopin（MT6891） |

## 为什么把源码拆出去

内核源码体积大，更新频繁，和构建脚本的节奏完全不是一回事。把两者绑在一个仓库里，每次改一行配置都要带着整棵树走；分开之后，工作流仓库可以很小，源码只认上游 ref。

每次构建实际发生的事：

1. 检出本仓库，只拿工作流、构建脚本、补丁和配置片段。
2. 浅克隆 `Hwhmi/kernel_xiaomi_mt6891chopin` 的指定 ref（默认 `chopin_16`）到 `$GITHUB_WORKSPACE/kernel`，并初始化子模块（包含 BakaSU）。
3. 把本仓库的 `scripts/*.sh`、`patches/` 和 `arch/arm64/configs/*.config` 覆盖到源码树。
4. 准备管理器、NoMount 和可选的 Re:Kernel / KPatch-Next。
5. 合并所有配置片段后统一编译，产出 `Image.gz-dtb`。

defconfig、驱动、Binder 这些内核代码始终来自 fork，构建器只负责往上叠功能。

## 两个工作流

| 工作流 | 用途 | 产物 |
|---|---|---|
| `chopin-kernel.yml`（Build Chopin kernel） | 基础构建：`stock` / `bakasu` / `sukisu` / `finasu`，独立 SUSFS 开关，可选 Droidspaces / NoMount / 扩展 NETFILTER | `Image.gz-dtb`、`.config`、`build-info.txt`、构建日志 |
| `build-kernel-features.yml`（完整构建） | 集成 Re:Kernel、KPatch-Next（含 KPM 嵌入）、NoMount，生成 AnyKernel3 并发布到 `latest-ak3` release | AnyKernel3 zip、构建日志与诊断信息 |

两个工作流都通过 `workflow_dispatch` 手动触发。基础构建适合先确认管理器与功能组合能不能过；完整构建再把 Re:Kernel、KPM 和 AK3 打包一起带上。

## 管理器路线

三个 KSU 管理器都会占用 `drivers/kernelsu` 和 `CONFIG_KSU` 命名空间，所以一次构建只能选一个。

| `manager` | 驱动来源 | SUSFS 配置 | 多管理器机制 |
|---|---|---|---|
| `stock` | 不接入 KSU 驱动 | 强制关闭，并剥离 `CONFIG_KSU` | 不适用 |
| `bakasu` | fork 内置 BakaSU 子模块（回退时拉取上游 BakaSU） | 开启：`CONFIG_KSU_SUSFS=y`；关闭：`CONFIG_KSU_MANUAL_HOOK=y` | `KSU_MULTI_MANAGER_SUPPORT`（默认开启） |
| `sukisu` | `SukiSU-Nova/SukiSU-Nova` `builtin-new` | 开启：`CONFIG_KSU_SUSFS=y` + `KSU_SUSFS_INLINE_HOOK=y`；关闭：`KSU_TAMPER_SYSCALL_TABLE=y` | dynamic manager（默认开启） |
| `finasu` | `LyraVoid/FinaSU` `v2.0.6` | 5.7+ 默认 Tracepoint；4.14 使用 `KSU_SUSFS=y` + `KSU_HOOK_SUSFS_INLINE=y`，必须 `susfs=true` | `KSU_DYNAMIC_MANAGER`（默认开启） |

多管理器不是把多个驱动同时编译进内核，而是启用所选管理器自己的白名单 / 动态管理器能力。

4.14 上的 KPM：SukiSU-Nova 内置 KPM 需要 Linux 5.10+，在这棵树上会强制关闭 `CONFIG_KPM`。需要使用 KPM 时，在完整工作流里启用 `kpatch`（KPatch-Next）；没启用 `kpatch` 时，SukiSU 构建只会打印告警。

FinaSU 证书：构建时会从对应 `finasu_ref` 的 GitHub Release APK 自动解析管理器证书，写入 `KSU_EXPECTED_SIZE/HASH`；也可以用 `manager_sign_size` 和 `manager_sign_hash` 手动覆盖。两者只提供一个，或者既没有 Release 又没有覆盖值时，构建会直接失败。

## FinaSU 与 4.14 内核

FinaSU v2.0.6 默认面向 5.7+ 内核，而目标 fork 是旧 4.14 内核树，API 有不少差异。构建时检测到内核没有 `struct selinux_policy`（旧 `selinux_ss` 布局）时，会自动应用固定补丁：

```text
patches/finasu-v2.0.6-4.14-legacy-selinux.patch
```

这个补丁处理 legacy SELinux policy、pre-4.17 syscall ABI、旧 fsnotify、页表 / 缓存刷新、seccomp、task work、nofault 用户拷贝和预初始化 runner UAPI 等兼容问题，并在 4.14 上把 FinaSU 的后端切换为目标树已有的 SUSFS Inline 调用点。

当前 4.14 适配的已知限制：

| 功能 | 状态 | 说明 |
|---|---|---|
| SELinux Hide | 关闭 | 4.14 是旧 `selinux_ss` API；`selinux_hide` 走空实现，`my_write_context` / `my_write_access` 返回 `-EOPNOTSUPP`，5.7+ 的 `backup_sepolicy` 路径不参与编译 |
| Preinit | 不触发 | runner 已做 4.14 UAPI 兼容并可编译嵌入，但目标树 `fs/exec.c` 没有 `ksu_setup_preinit_file` / `ksu_preinit_handle_post_execveat` 调用点 |
| Netisolate | 不可用 | 4.14 属于 pre-4.17 syscall ABI，初始化时返回 `-ENODEV` |
| FinaSU + 关闭 SUSFS | 不支持 | 4.14 只能使用 SUSFS Inline hooks；`susfs=false` 会在配置阶段被拒绝 |
| Tracepoint hook 后端 | 关闭 | `CONFIG_KSU_HOOK_TRACEPOINT` 被禁用，改用 `CONFIG_KSU_HOOK_SUSFS_INLINE` |

基础的 KSU sepolicy 规则注入仍通过 legacy 路径实现；`avc_spoof` 是独立功能，不随 SELinux Hide 一起关闭。

:::warning
补丁固定对应 FinaSU `v2.0.6`。升级 `finasu_ref` 时，需要同步更新 `patches/finasu-v2.0.6-4.14-legacy-selinux.patch`，否则可能无法应用或出现编译 / 运行时问题。当前只完成编译与打包验证，还没有做真机测试。
:::

## 常用组合

| 目标 | 推荐输入 |
|---|---|
| BakaSU + SUSFS + NoMount + NETFILTER | 基础工作流默认值：`manager=bakasu`、`susfs=true`、`nomount=true`、`netfilter=true` |
| SukiSU-Nova + SUSFS | `manager=sukisu`、`susfs=true` |
| SukiSU-Nova 无 SUSFS | `manager=sukisu`、`susfs=false`（4.14 自动使用 `KSU_TAMPER_SYSCALL_TABLE`） |
| FinaSU（当前 4.14 内核） | `manager=finasu`、`susfs=true`（必选） |
| 无 root 基线 | `manager=stock`（SUSFS 开关会被忽略） |
| 完整 AK3 + KPM | 完整工作流：`integrations=rekernel+kpatch`、`kpms=hello,inlinehook,syscallhook` |

## 输入项

+++primary  展开：工作流输入说明

| 输入 | 可用工作流 | 默认值 | 说明 |
|---|---|---|---|
| `manager` | 两者 | `bakasu` | `stock` / `bakasu` / `sukisu` / `finasu`，一次构建只选一个 |
| `susfs` | 两者 | `true` | 是否启用 SUSFS；`stock` 强制忽略；4.14 上的 `finasu` 必须为 `true` |
| `kernel_ref` | 两者 | `chopin_16` | 内核源码分支、标签或提交 |
| `nomount` | 两者 | `true` | 是否以 built-in 方式集成 NoMount |
| `nomount_ref` | 两者 | `v2.3.1` | NoMount 分支或标签 |
| `netfilter` | 两者 | `true` | 是否合并扩展 NETFILTER 配置片段 |
| `droidspaces` | 两者 | `false` | 是否合并 `droidspaces.config` |
| `sukisu_ref` | 两者 | `5a3ec4145059ed2c4f22c70a16a28a616e104c33` | SukiSU-Nova `builtin-new` 锁定提交 |
| `finasu_ref` | 两者 | `v2.0.6` | FinaSU 分支或标签；兼容补丁按 `v2.0.6` 固定 |
| `bakasu_ref` | 仅基础 | 空 | 仅当源码没有内置 BakaSU 时作为回退 ref；当前 fork 内置 BakaSU 时无效 |
| `manager_sign_size` | 两者 | 空 | 管理器证书大小覆盖（如 `0x2cc`） |
| `manager_sign_hash` | 两者 | 空 | 管理器证书 SHA-256 覆盖；必须与 `manager_sign_size` 同时设置 |
| `integrations` | 仅完整 | `rekernel+kpatch` | `rekernel` / `kpatch` / `rekernel+kpatch` |
| `rekernel_ref` | 仅完整 | `11.7` | Re:Kernel 版本 |
| `kpatch_ref` | 仅完整 | `main` | KPatch-Next 版本 |
| `kpms` | 仅完整 | 空 | 要嵌入的 KPM 模块名，逗号分隔（可选 `hello,inlinehook,syscallhook`） |
| `strict_warnings` | 仅完整 | `false` | 是否把编译警告当作错误；首次运行建议保持关闭 |
| `localversion` | 仅完整 | 空 | 内核名称后缀，如 `MyKernel`；会清理 `EXTRAVERSION` 并关闭 `LOCALVERSION_AUTO` |

+++

## 扩展 NETFILTER

`netfilter=true` 时，会合并 `arch/arm64/configs/netfilter.config`，在原有 iptables / conntrack / NAT / TPROXY 之上补齐：

- nf_tables（`CONFIG_NF_TABLES` 及 IPv4 / IPv6 / inet / netdev / bridge 表）
- ipset（全部 bitmap / hash / list 集合类型及 `NETFILTER_XT_SET`）
- ebtables（`BRIDGE_NF_EBTABLES` 及 broute / filter / nat 表、常用匹配与目标）
- 桥接 netfilter（`BRIDGE_NETFILTER`，用于热点 / 桥接防火墙）
- IPv6 NAT / masquerade / NPT
- 常用 xtables 扩展：addrtype、connbytes、connlabel、recent、sctp、dccp、cpu、devgroup、dscp、ipcomp、nfacct、osf、rateest、realm、physdev，以及 audit / checksum / log / notrack / tee / tcpoptstrip 等 target

这套配置主要是给热点、透明代理和容器网络用的。不勾也能正常构建，只是少了这些表。

## NoMount

NoMount 是 VFS 路径重定向框架。chopin 是 4.14 非 GKI 内核，所以按官方 `kernel/README.md` 的 “Automatic Built-in Integration” 方式集成：

1. `scripts/prepare-nomount.sh` 拉取指定 ref 的 `kernel/setup.sh` 并执行；脚本会克隆源码到内核树并建立 `fs/nomount` 符号链接，同时写入 `fs/Makefile` / `fs/Kconfig`。
2. 构建设置 `CONFIG_NOMOUNT=y`（`select KEYS`），由 `fs/nomount` 参与内核编译。
3. 用户态仍然用 NoMount 官方 Metamodule + `nm` 命令管理规则，内核只提供 VFS 支持。

默认版本是 `v2.3.1`，可以用 `nomount_ref` 覆盖。

## Re:Kernel、KPatch-Next 与 AnyKernel3

下面这些只在完整构建工作流里提供：

- **Re:Kernel**：使用 `Sakion-Team/Re-Kernel`，默认 `11.7`。`scripts/prepare-rekernel.sh` 负责应用、校验，并处理 4.14 Binder 兼容差异。
- **KPatch-Next**：使用 `KernelSU-Next/KPatch-Next`，默认 `main`。构建时下载 arm64 bare-metal GCC 工具链，生成 `kpimg`、`kptools`、`kpatch` 以及示例 KPM（`hello.kpm`、`inlinehook.kpm`、`syscallhook.kpm`）。
- **KPM 嵌入**：用 `kpms` 指定要嵌入的 KPM 名称（逗号分隔，仅在 `integrations` 包含 `kpatch` 时生效）；`kptools` 会把 KPM 嵌进内核镜像，生成 `Image.kpatch.gz-dtb`。
- **AnyKernel3**：使用 `osm0sis/AnyKernel3` 模板，把最终内核镜像打包为 `<device>-AnyKernel3-<integrations>.zip`。

每次完整构建成功后，AK3 zip 会附加到仓库的 `latest-ak3` Release；同名标签会被新构建更新。

## 产物与日志

| 工作流 | 产物 / Artifact | 内容 |
|---|---|---|
| 基础构建 | `<device>-<manager>[-susfs][-droidspaces]-<sha>` | `Image.gz-dtb`、`.config`、`build-info.txt`、`kernel-build.log` |
| 基础构建（失败） | `<device>-<manager>-failed-build-log` | 编译失败日志 |
| 完整构建 | `<device>-AnyKernel3-<integrations>-<sha>` | AnyKernel3 zip，保留 30 天 |
| 完整构建 | `<device>-<integrations>-logs-<sha>` | 构建日志、`.config`、`build-info.txt`、`SUMMARY.md`，保留 14 天 |
| 完整构建（失败） | `<device>-<manager>-<integrations>-failure-diagnostics` | 失败摘要、日志、配置和工具链信息，保留 14 天 |
| 完整构建（发布） | Release `latest-ak3` | 最新的 AnyKernel3 zip |

`build-info.txt` 记录本次构建的设备、管理器、SUSFS、集成项、内核 / 驱动提交、NoMount、NETFILTER、内核版本和自定义后缀等关键信息。

## 几个容易踩的点

- `stock` 会剥离 `CONFIG_KSU` 并忽略 `susfs` 开关；fork 的 `chopin_defconfig` 默认启用 BakaSU + SUSFS，所以无 root 路线会在构建时重新 `olddefconfig`。
- fork 已内置 BakaSU 子模块，`bakasu_ref` 只在源码没有内置 BakaSU 时生效，否则会保持 fork 锁定的子模块提交。
- `manager_sign_size` 和 `manager_sign_hash` 必须成对设置。
- 4.14 上的 `finasu` 必须使用 `susfs=true`，而且兼容补丁固定对应 `v2.0.6`；升级 `finasu_ref` 要同步改补丁。
- NoMount 在 4.14 上是 built-in 集成，不是可加载的 GKI LKM。
- `strict_warnings=false` 时会追加 `-Wno-error`，避免 4.14 旧代码里的警告把构建打断。
- `ares` 支持已经移除，当前只保留 chopin（MT6891）。

## 怎么跑

在 GitHub 仓库的 Actions 页面选一个工作流，点 `Run workflow`，填 `manager`、`kernel_ref` 和需要功能对应的输入，然后运行。

第一次建议先用 `manager=stock`、`susfs=false` 跑一遍基础构建，确认源码能拉下来、defconfig 能生成、`Image.gz-dtb` 能产出。确认链路通了，再逐个加 BakaSU / SukiSU / FinaSU、SUSFS、Re:Kernel、KPatch 和 NoMount。

构建日志里重点看三处：

1. 源码浅克隆和子模块初始化有没有成功；
2. `prepare-*.sh` 有没有把补丁和配置片段覆盖进 `kernel/`，以及 `headers_install` 有没有完成；
3. `olddefconfig` 之后，关键 `CONFIG_*` 是否符合预期。

内核构建不是点一下就一定出包。先把基础路线跑通，再往上叠功能，排错会轻松很多。
