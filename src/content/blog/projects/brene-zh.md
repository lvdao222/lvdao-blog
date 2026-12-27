---
title: BRENE 汉化：给 KernelSU 模块的 WebUI 加上中文
link: brene-zh
catalog: true
date: 2026-11-26 20:00:00
updated: 2026-12-27 12:00:00
history:
  - date: 2026-12-27 12:00:00
    note: 同步上游 v0.0.79：恢复已验证启动哈希伪装，新增 BreZygisk Unmount 与隐藏 ADB socket，补齐新增功能和错误提示的中文文案，并保留 fork 兼容修复。
  - date: 2026-12-17 06:50:00
    note: 同步上游 v0.0.78：支持 SUSFS 2.2.0–2.5.0，新增 post-boot 阶段，并把 mksh、shebang 与非标准 /sdcard 隐藏修复迁到新阶段。
description: Fork 了 BRENE（带 SUSFS 支持的 KernelSU Root 隐藏模块），同步上游 v0.0.79；提供简体中文 WebUI 和中英文切换，保留 mksh、shebang 与非标准 /sdcard 路径隐藏修复。
cover: /img/covers/closeup.webp
tags:
  - 汉化
  - Android
  - KernelSU
  - SUSFS
categories:
  - 项目
---

仓库：[lvdao222/BRENE](https://github.com/lvdao222/BRENE)

BRENE 是一个带 SUSFS 支持的 KernelSU Root 隐藏模块。这个仓库是它的简体中文 fork，当前同步基线为上游 **v0.0.79**，fork 版本也是 **v0.0.79**。

## 这次更新了什么

v0.0.79 跟随上游恢复并新增了一批功能，WebUI 里的新开关、说明和错误提示也补齐了中英文文案：

| 改动 | 现在怎么用 |
|---|---|
| 上游 v0.0.79 | 恢复已验证启动哈希伪装，新增 BreZygisk Unmount 和隐藏 ADB socket |
| 检测与界面 | 更新模块检测列表和 WebUI 界面 |
| 中英文文案 | 补齐新增功能、说明和错误提示的中英文文本，`Strong Keyboxes` 作为固定英文名保留 |
| fork 兼容修复 | 继续保留 mksh / POSIX、脚本 shebang、非标准 `/sdcard` 路径隐藏修复，并维持递增的 `versionCode` |

## 做了什么

- 把 WebUI 汉化成简体中文；
- 在「设置 → 语言」里加入 English / 简体中文切换，选择保存在本机，切换后静态文案和动态内容一起重绘；
- 保留 fork 的兼容性修复：模块脚本使用 `/system/bin/sh`，`utils.sh` 兼容 mksh，非标准 `/sdcard` 路径隐藏改用完整路径匹配；
- 保留上游的路径隐藏、挂载隐藏、应用目录隐藏和属性伪装等功能。

## 安装与更新

1. 从 [Releases](https://github.com/lvdao222/BRENE/releases/latest) 下载最新的 `BRENE-*-zh.zip`；
2. 在 KernelSU 模块管理器里刷入；
3. 首次安装后重启设备。

已经装过本模块的用户更新后可以直接热重载，不用重启。模块管理器会通过 `update.json` 检查新版本。

本模块的内核需要已经集成 SUSFS。上游 v0.0.79 列明支持 SUSFS 2.2.0、2.3.0、2.4.0 和 2.5.0，其他版本能不能用取决于对应内核的实现。

## 跟进上游

上游更新后，同步脚本会用 `git merge-file` 合并 WebUI 三方文本，并更新 `upstream/` 基线。合并完要重新检查 fork 的几处修复是否还在，然后跑：

```sh
node tools/check-i18n.mjs
python tools/check-html.py
python tools/pack.py
```

`check-i18n.mjs` 检查中英文词条和占位符是否对称，`check-html.py` 检查可见文本和属性有没有漏翻，`pack.py` 在两项检查都通过后才生成发布 zip。

## 许可

上游与本 fork 均以 **AGPL-3.0** 发布。原作者署名保留在 `module/module.prop`，本 fork 的修改同样按 AGPL-3.0 提供源码。设置页里也能看到汉化维护者署名、修改声明和源码入口。
