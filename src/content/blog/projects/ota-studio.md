---
title: OTA Studio：给 OPPO / 一加 / realme 找全量包、查 ARB 的 Windows 工作台
link: ota-studio
catalog: true
date: 2026-12-27 13:30:00
updated: 2026-12-31 18:25:00
history:
  - date: 2026-12-31 18:25:00
    note: OTA Studio 升到 v0.4.0；补上 OOS Downloader / OxygenUpdater OTA 来源、单分区镜像下载和下载任务改进。
description: 面向 Windows 的 OPPO / 一加 / realme 全量 OTA 图形化工作台：按机型和地区查最新完整包与历史版本，直读包内 ARB，单独下载分区镜像，再交给 NDM 下载并用 lvdao-tool 解包。
cover: /img/covers/g06.webp
tags:
  - Android
  - ColorOS
  - OTA
  - Windows
  - 工具
categories:
  - 项目
---

仓库：[lvdao222/OTA-Studio](https://github.com/lvdao222/OTA-Studio)

OTA Studio 是给 Windows 做的 OPPO / 一加 / realme 全量 OTA 图形化工作台。从一个型号开始，它把版本查询、完整包链接验证、ARB 检查和下载归档串到一处：下载交给本机 Neat Download Manager，解包可以接着调用 [lvdao-tool](/post/lvdao-toolbox/)。

项目在 2026-12-27 首次开源，当前版本 `v0.4.0`，原创代码使用 MIT License。最新版从仓库 Releases 下载，国内镜像放在 README 的蓝奏云文件夹里。

![OTA Studio 的 OTA 查询页](/img/posts/ota-studio/ota-studio-dark.png)

## 这次更新了什么

`v0.4.0` 把查询范围从官方目录和 ARB 记录继续向外扩，同时补上了直接从完整 OTA 提取单个分区镜像的能力。

| 改动 | 现在怎么做 |
|---|---|
| 补充 OTA 来源 | 合并 OOS Downloader 的机型、地区、Android 版本、分支和 `taste` 配置并直接查询 OTA 协议；协议未命中时再读取 OxygenUpdater 收录的完整包记录 |
| 单独下载分区镜像 | 不必先下载整包，可以从完整 OTA 单独提取并下载某个镜像分区；`init_boot`、`boot`、`vendor_boot`、`dtbo`、`recovery` 五个常用镜像优先显示 |
| 下载任务更好处理异常 | 支持“强制停止”本地终态；复制 OTA 链接前先解析并验证最终跳转，只复制真正的二进制下载直链 |
| 签名链接提醒 | 下载任务实时显示临时签名链接的剩余有效时间，最后 5 分钟和过期状态会单独警告 |
| 检查新版本 | 设置页“关于此项目”可以从 GitHub 最新 Release 检查更新，并打开可执行文件下载地址或发布页 |

## 能做什么

| 环节 | 现在怎么做 |
|---|---|
| 找机型 | 先选品牌，再按中文名、英文名、代号或型号代码搜索；候选按产品家族合并，地区在第二行选，同地区有多个硬件型号时再选第三级 SKU |
| 选版本 | 版本框同样支持搜索；选定机型和地区后汇总官方最新版与历史版本，输入 `17` 只匹配 `17.0.x.xxx`；留空表示版本号最高的可用完整包 |
| 查最新完整包 | 合并官方直连、完整包目录、OOS Downloader 等来源的候选，再按版本号排序选最新全量包，而不是官方接口的机型基础版本 |
| 查 ARB | 优先匹配 OnePlus ARB Checker 的公开数据库；索引里没有所选版本时，用 HTTP Range 只读 OTA 包里的 `payload.bin`、更新清单和 `xbl_config` |
| 下载完整包 | 调用本机 Neat Download Manager 的 WebSocket 接口，读取 NDM 本机数据库获取真实任务状态；完成后归档并校验 MD5 与长度 |
| 下载分区镜像 | 从完整 OTA 单独提取并下载指定分区，不必先下载整包；常用镜像优先显示，其余镜像可以搜索 |
| 解包 | 可选调用 `lvdao-tool` 解包全部可用分区；失败的分区可以单独重试，不重复下载 OTA |

## 机型与版本

机型候选按产品家族合并，而不是按地区 SKU 拆分。例如选「一加 10 Pro」会保留全部型号代码和 CN / EU / GLO / IN 等地区，第二行的地区选择再决定实际查询哪个版本；同一地区对应多个硬件型号时（比如 OnePlus Pad Go 2 的 Wi-Fi 版和 5G 版），界面会多出一级「具体 SKU」，版本索引和留空最新都严格绑定所选型号。

版本索引会并行请求官方机型接口与各型号历史目录，并对同一机型、地区缓存 5 分钟。版本索引加载和「留空最新」复用同一个进行中的请求，来回切换或重复查询不会再次等待网络。

内置 OTA 目录没收录的型号也有兜底：程序会并行为该型号与地区扫描官方 A–Z 固件分支，例如 OPPO A1 Pro（`PHQ110`）能取到官方 `14.0.0.3100` 等完整包。

OTA 来源还在继续合并。OOS Downloader 的机型、地区、Android 版本、分支和 `taste` 配置会直接用于查询 OTA 协议，可补充旧配置看不到的版本，例如一加 13 欧版 `CPH2653_17.0.2.300(EX01)`。OOS 协议未命中时，程序还会读取 OxygenUpdater 收录的完整包记录，并明确标注来源和链接可能过期的风险。

已退出官方 Component OTA 数据库的老机型走精确的历史版本记录。以 OnePlus 9 为例，欧版 `LE2113`、印度版 `LE2111`、北美版 `LE2115` 来自 ARB 数据库，国行 `LE2110` 与国际版 `LE2115` 使用随程序发布的旧机型版本记录。官方完整包链接已经下架时，界面会明确标成「仅版本记录」，不会伪造下载地址。

官方目录解析同时支持地区的完整对象列表和按 Android 版本分组的数组格式；手表、手环等可穿戴设备会从手机 OTA 机型列表里过滤掉。

## ARB 和目录数据

ARB / 防回滚状态优先匹配 OnePlus ARB Checker 的公开 `database.json`。索引缺少所选版本时，程序通过 HTTP Range 读取该 OTA 包中的 `payload.bin`、更新清单和 `xbl_config`，直接解析包内 ARB 值——只传输所需区间，不下载完整包，也不拿其他型号或相邻版本猜。

机型库与 ARB 数据支持自动同步：同时测试 jsDelivr 的多个节点和 GitHub Raw，选择能连上且延迟最低的镜像；内容先完整校验，再原子替换本地缓存。右上角显示上次成功更新的日期与时间，并提供手动刷新按钮，设置里可以关闭自动检查。

下载前还会做官方域名白名单、临时链接验证和签名有效期识别。

## 下载与解包

OTA Studio 只调用本机 Neat Download Manager 的 WebSocket 接口，不提供其他下载器的降级路径。任务状态从 NDM 本机数据库读取，完成后自动归档，再做 MD5 与长度校验。

下载任务支持“强制停止”本地终态：即使 NDM 数据库里还残留“下载中”，旧记录也不会再把任务覆盖回来，可以重新下载或移除记录。复制 OTA 链接时会先解析并验证最终跳转，只复制真正的二进制下载直链；临时签名链接的剩余有效时间会实时显示，最后 5 分钟和过期状态有单独警告。

如果只需要某个分区，可以从完整 OTA 单独提取并下载镜像，不必先下载整包。`init_boot`、`boot`、`vendor_boot`、`dtbo`、`recovery` 五个常用镜像优先显示，其余镜像放在可搜索的二级区域，并支持进度显示、保存路径和中途取消。

需要提取分区时，可以勾选调用 `lvdao-tool` 解包全部可用分区。某个分区解包失败可以单独重试，已经下载好的 OTA 不会重新下载。程序不收集遥测。

## 为什么是 WPF + 单文件

主程序是 C# WPF 的 `net48` 应用，只依赖 Windows 自带的 .NET Framework 4.8，不带 Python、Qt 或浏览器内核。体积小是因为大部分东西都交给了系统：

- 图标、中英文机型索引和 OTA 协议目录作为资源嵌入程序；
- `Microsoft.Data.Sqlite` 等托管组件通过 Costura 嵌入，运行时释放到应用缓存目录；
- 原生 C++ 启动器在 WPF 启动前检查 .NET Framework 4.8。

启动器读取注册表：

```text
HKLM\SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full\Release
```

`Release >= 528040` 视为已安装 .NET Framework 4.8。没装时不会硬拉 WPF 主程序，而是弹出中文提示，点「是」后用默认浏览器打开微软官方下载页。

支持环境：

| 系统 | 要求 |
|---|---|
| Windows 11 | 直接运行 |
| Windows 10 | 1607 及以上 |
| Windows 8.1 | 直接运行 |
| Windows 7 SP1 | 需要 .NET Framework 4.8 及 SHA-2 / TLS 1.2 相关系统更新 |

界面走 Miuix 视觉语言，深色 / 浅色主题跟随系统。

## 构建与自测

构建需要 .NET 8 SDK，以及 Visual Studio Build Tools 的 MSVC、Windows SDK 和 C++ 桌面工具链。在仓库根目录执行：

```powershell
.\build.ps1
```

脚本依次做四件事：

1. 把 `src/OtaStudio.App/OtaStudio.App.csproj` 编译成 `net48` 的 WPF 程序；
2. 用 Costura 把依赖嵌入单个 `OTAStudio.exe`；
3. 用 MSVC 把图标、清单和 WPF 主程序嵌进原生启动器；
4. 输出 `dist/OTA-Studio.exe`。

只编 WPF 主程序和跑集成自测：

```powershell
dotnet build src\OtaStudio.App\OtaStudio.App.csproj -c Release
dist\OTA-Studio.exe --self-test "$env:TEMP\ota-studio-selftest.txt"
```

自测覆盖内置机型索引、数字型号分词、官方 OTA 加密查询、临时链接解析、ARB 包内直检、镜像测速、最新开源数据同步和 NDM 数据库读取。

仓库还带了 GitHub Actions 工作流 `Build`：在 `windows-latest` 上装 .NET 8，执行 `.\build.ps1`，把 `dist/OTA-Studio.exe` 作为 `OTA-Studio-win-x64` artifact 上传。

:::warning
**刷机、降级有风险。** 下载的完整包和查询结果只能作为核对依据，OTA Studio 不替代厂商刷机工具；动手前先核对型号、地区、ARB 与 Bootloader 限制，并备份数据。
:::

## 已知边界

+++primary 展开：已知边界

- 精确历史版本只能来自可访问的公开完整包目录、ARB 版本记录或内置旧机型记录；更早期且这些来源都没有收录的机型会明确提示，不伪造版本或下载链接。
- 官方接口公钥或协议变化时，需要更新内置协议数据。
- ColorOS 17 的公开 `taste` 尝鲜分支已纳入自动查询；运营商定制、封闭内测、账号绑定、设备凭证或完全未收录的已下架包仍不在自动查询范围。
- Windows 7 已停止安全更新，建议只在隔离或兼容环境中使用。
- OTA Studio 不替代厂商刷机工具，刷机前仍要自己核对型号、地区、ARB 与 Bootloader 限制。

+++

## 数据与许可

+++primary 展开：数据来源与许可

- OTA Studio 原创代码采用 [MIT License](https://github.com/lvdao222/OTA-Studio/blob/main/LICENSE)。
- 内置中英文机型索引来自 [KHwang9883/MobileModels](https://github.com/KHwang9883/MobileModels)，源提交 `edc8a18e215bf7f81eb50ab7285a3305312e6b54`；该派生数据采用 CC BY-NC-SA 4.0，发布二进制时应遵守非商业、署名和相同方式共享条件。
- ARB 索引与 `xbl_config` 解析思路参考 [Bartixxx32/Oneplus-antirollchecker](https://github.com/Bartixxx32/Oneplus-antirollchecker)，OTA 包解析由 OTA Studio 以独立 C# 实现完成。
- `SharpZipLib`、`SharpCompress`、`System.Buffers`、`System.Memory` 与 `System.Runtime.CompilerServices.Unsafe` 采用 MIT License。
- `oplus-ota` 的 OTA 协议与 OTA Pulse 目录采用 Apache License 2.0。
- OOS Downloader 仅作为公开 OTA 元数据与渠道配置来源，方便补充 OxygenUpdater 已收录的 OPPO / 一加 / realme 版本；其接口不由本项目控制，也没有可用性保证。

完整许可见仓库里的 `THIRD_PARTY_NOTICES.md`。

+++
