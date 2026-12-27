---
title: Lvdao AI Icons：给 ColorOS 17 的三方 AI 应用换一套图标
link: lvdao-ai-icons
catalog: true
date: 2026-12-27 12:00:00
description: 面向 ColorOS 17 的个人 AI 应用图标包，通过 KernelSU / Magisk 模块写入 115 个第三方应用的图标，并用 HomeTint 规则处理官方 ART+ 兜底与两个系统应用图标。
cover: /img/covers/g05.webp
tags:
  - Android
  - ColorOS
  - 图标
  - OnePlus 13
  - KernelSU
categories:
  - 项目
---

仓库：[lvdao222/lvdap-ico](https://github.com/lvdao222/lvdap-ico)

ColorOS 只能整体切换图标风格，没法按应用决定哪些图标换、哪些保留官方样式。Lvdao AI Icons 是给 OnePlus 13（`CPH2653`）的 ColorOS 17 做的个人图标包：把常用 AI 应用和一批第三方应用换成另一套图标，系统应用默认不动。

:::warning
**这是会写入系统数据的 Root 模块。** 它针对 ColorOS 17 和 OnePlus 13 制作，不代表能直接套到其他机型或系统版本。安装前先备份现有的 `/data/oplus/uxicons`，并确认自己能通过 Root 管理器停用模块和恢复文件。
:::

![Lvdao AI Icons 的第三方应用图标预览](/img/posts/lvdap-ico/preview.png)

## 它怎么工作

图标包不是单纯的 APK，而是一个 KernelSU / Magisk 模块。开机阶段脚本按包名把图标写进 `/data/oplus/uxicons/<包名>/`，设置属主和 SELinux 标签；系统启动完成后再清理桌面图标缓存，让新图标重新加载。

每套图标使用两张 240×240 PNG：

| 文件 | 放什么 |
|---|---|
| `recfg.png` | 完整前景图，当前是带透明底的角色图标 |
| `recbg.png` | 背景层，当前保持透明 |

完整人物图要放在 `recfg.png`。把它塞进 `recbg.png` 后，ColorOS 会按背景层处理，人物容易发灰。

## 仓库里有什么

| 文件 | 用途 |
|---|---|
| `dist/LvdaoIconPack-v0.5.zip` | 当前完整模块，覆盖 115 个第三方应用 |
| `dist/HomeTint-LvdaoRules.zip` | 默认 HomeTint 规则：已替换应用保留模块图标，未覆盖应用走官方 ART+ |
| `dist/HomeTint-LvdaoRules-monet.zip` | 实验性的莫奈规则，自动取色不稳定，容易把深色图形生成黑块 |
| `dist/theme-pack/manifest.json` | 图标包匹配记录与未覆盖应用清单 |

默认规则选择 ART+，是因为未覆盖应用仍能保留每个应用自己的双色底板。莫奈层只有一个前景色，复杂角色图很难仅靠透明度保住层次，所以暂时只把莫奈配置放在实验位置。

## 安装图标模块

1. 下载仓库里的 `dist/LvdaoIconPack-v0.5.zip`。
2. 在 KernelSU 或 Magisk 管理器的模块页面选择从本地安装。
3. 重启手机，让开机脚本写入覆盖并刷新桌面缓存。

已经装过旧版本时，更新后重启即可。仓库当前版本号是 `v0.5`、`versionCode=5`。

需要还原时，先在管理器里停用或删除模块并重启。仓库说明这样会恢复系统默认图标；如果还不能接受，也可以用安装前备份的 `uxicons` 目录手动回滚。使用 HomeTint 规则时，还要同步停用 HomeTint 或恢复原来的规则备份。

## 可选的 HomeTint 兜底

图标模块只负责它覆盖的 115 个应用。ColorOS 本身不能逐应用切图标风格，仓库因此准备了 [ShiomiMio/HomeTint](https://github.com/ShiomiMio/HomeTint) 的规则备份，让三类应用可以同时存在：

- 已被模块替换的应用：规则为 `none`，保留模块写入的图标；
- 未覆盖的第三方应用：默认也写 `none`，继续显示官方 ART+；
- 系统应用：只让 `games` 和电话使用额外准备的彩色图标，其余保持官方样式。

HomeTint 的运行时代码来自上游，使用 GPL-3.0-or-later；图标模块本身不包含 HomeTint 代码。安装 HomeTint APK 并启用 LSPosed 作用域后，在 ColorOS 里保持 **ART+**，不要切到「材料」，再从 HomeTint 的备份与恢复页面导入 `dist/HomeTint-LvdaoRules.zip`，最后重启桌面或手机。

## 当前限制

- 覆盖范围是 115 个第三方应用，不是全局图标主题；新应用或新版本包名仍可能落到清单之外。
- 系统应用不直接吃 `/data/oplus/uxicons` 的这套规则，默认仍保留官方图标；只有可选的 HomeTint 配置额外处理了 `games` 和电话。
- 莫奈自动配色仍需要逐个应用制作干净的白色遮罩，现成的 `monet` 配置只适合试验，不建议作为日常默认。
- 图标素材来自 Simple Icons、Material Symbols 和 Arcticons；品牌名称与标志归各自权利人所有，项目定位是个人界面定制。

重新生成图标或模块需要 Node.js 和 Python，仓库里保留了处理参考图、构建模块和生成 HomeTint 备份的脚本；只使用现成模块时不需要运行这些构建步骤。
