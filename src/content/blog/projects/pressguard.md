---
title: PressGuard 急按守护：连按电源键，录音并报警
link: pressguard
catalog: true
date: 2026-12-14 20:00:00
description: 面向已 root Android 设备的紧急求助模块：5 次电源键开始录音，20 次进入紧急拨号；默认 SAFE_TEST=1，只打开拨号盘，不会真的拨出。
cover: /img/covers/g16.webp
tags:
  - Android
  - root
  - Magisk
  - KernelSU
  - 安全
categories:
  - 项目
---

仓库：[lvdao222/pressguard](https://github.com/lvdao222/pressguard)

PressGuard 是一个面向 **已 root Android 设备** 的紧急求助模块：短时间内连续按电源键，自动开始录音；继续连按到设定次数后，自动进入系统紧急拨号并拨打报警号码。

项目以 Magisk / KernelSU / APatch 模块形式安装，主要面向 Android 13，代码尽量用 AOSP 公共接口，不绑定某一个厂商。已经在小米 / MIUI 上针对后台启动、紧急拨号和麦克风权限做过兼容，但不同 ROM 的拨号界面仍有差异，**不能保证所有机型都能自动完成拨号**。

:::warning
这是紧急求助工具，不是隐蔽监控软件。录音、自动拨号都可能受当地法律限制；安装和使用前请确认你有权这样做。真实报警测试必须事先取得相关方同意，不要拿真实 110 做测试。
:::

## 默认行为

- 在 `RECORD_WINDOW_SEC`（默认 5 秒）内连按电源键 `RECORD_AFTER`（默认 5）次：开始录音
- 在 `ALARM_WINDOW_SEC`（默认 20 秒）内连按电源键 `ALARM_AFTER`（默认 20）次：亮屏、倒计时，然后自动拨打 `ALARM_NUMBER`（默认 110）
- 长按电源键达到 `LONG_PRESS_MS`（默认 1500 ms）不计入连按次数，也不会清空已有计数
- 报警倒计时期间按音量减：取消本次拨号，并结束本次录音
- 录音中按音量减：停止并保存录音
- 录音时通知栏显示常驻通知，可以直接点“停止录音”
- 录音和拨号流程默认不播放提示音；报警时可以自动开免提
- 录音只采集环境音（麦克风），**不是通话录音**
- 录音文件不自动删除，默认保存到 `/sdcard/PressGuard/`

## 第一次装：先别真的拨

首次安装默认 `SAFE_TEST=1`：

- 会完整执行亮屏、打开系统紧急拨号盘、输入报警号码
- **绝不会点击拨号按钮**
- 适合先验证设备兼容性

确认设备能正常打开拨号盘后，再改配置：

```sh
su -c 'sed -i "s/^SAFE_TEST=.*/SAFE_TEST=0/" /data/adb/pressguard/config.conf'
su -c 'sh /data/adb/modules/pressguard/action.sh restart'
```

`action.sh test-alarm-safe` 还会写入一个 10 分钟有效的运行时安全标记，所以即使配置已经是 `SAFE_TEST=0`，这个测试也不会真的拨号。

## 它是怎么工作的

模块由两部分组成：

| 组件 | 路径 | 作用 |
|---|---|---|
| root 守护进程 | `bin/classes.dex` | 读取 `/dev/input/event*` 电源键事件、计数、倒计时、打开紧急拨号盘、UI 自动化 |
| 辅助 APK | `app/PressGuard.apk` | 申请麦克风权限、运行前台录音服务、显示通知栏“停止录音”按钮、在 MIUI 拒绝 shell 后台启动界面时作为跳板 |

辅助 APK 由 `service.sh` 在开机后自动安装并授权，不需要手动打开。如果辅助 APK 安装或启动失败，root 会退回自己的录音子进程，保证录音不丢；但这条兜底路径没有通知栏按钮，只能按音量减停止。

root 守护进程用独立子进程执行兜底录音，避免某些 MTK / MIUI 设备在初始化麦克风时崩溃，把电源键监听一起带走。

## 安装

1. 从 Releases 下载 `pressguard.zip`
2. 在 Magisk、KernelSU 或 APatch 中刷入
3. 重启设备
4. 用 root 跑一次状态检查：

```sh
su -c 'sh /data/adb/modules/pressguard/action.sh status'
```

正常输出应包含：

```text
running: pid ...
helper: /data/app/.../base.apk
helper version: 1.3.3
recording: no
```

如果显示 `not running`，看日志：

```sh
su -c 'tail -50 /data/adb/pressguard/pressguard.log'
su -c 'tail -50 /data/adb/pressguard/stdout.log'
```

从旧名 `PowerGuard` 升级时，直接刷入新包并重启即可。模块会禁用旧模块、迁移旧配置和暂存录音，并把 `/sdcard/PowerGuard/` 里的 WAV 移到 `/sdcard/PressGuard/`。旧辅助 APK 会被自动卸载，避免重复通知和权限。

## 配置

配置文件在 `/data/adb/pressguard/config.conf`。修改后重启设备，或者执行：

```sh
su -c 'sh /data/adb/modules/pressguard/action.sh restart'
```

| 配置 | 默认值 | 说明 |
|---|---|---|
| `RECORD_AFTER` | `5` | 多少次短按开始录音 |
| `ALARM_AFTER` | `20` | 多少次短按触发报警 |
| `RECORD_WINDOW_SEC` | `5` | 录音连按的统计窗口（秒） |
| `ALARM_WINDOW_SEC` | `20` | 报警连按的统计窗口（秒） |
| `LONG_PRESS_MS` | `1500` | 按住超过该毫秒数视为长按，不计入次数 |
| `ALARM_NUMBER` | `110` | 报警号码 |
| `SAFE_TEST` | `1` | `1` = 只打开拨号盘并输入号码；`0` = 真正拨出 |
| `DEBUG` | `0` | `1` = 改拨 `DEBUG_NUMBER`，用于解锁状态下的普通号码测试 |
| `DEBUG_NUMBER` | `10086` | 调试号码示例，可以改成自己的测试号码 |
| `CANCEL_SEC` | `8` | 报警前倒计时秒数，期间按音量减可取消 |
| `MAX_RECORD_SEC` | `0` | 单次录音上限（秒）；`0` = 不限，直到手动停止 |
| `SAMPLE_RATE` | `16000` | WAV 采样率，单声道 16-bit PCM |
| `MIN_FREE_MB` | `200` | 剩余空间低于该值时不再开始新录音 |
| `SPEAKER_ON_ALARM` | `1` | 拨出后尝试点击免提按钮 |

几个注意点：

- `DEBUG=1` 时使用普通 `ACTION_CALL`，锁屏状态下会被 Android 拒绝，必须先解锁。
- 普通号码（比如 `10086`）不能通过紧急拨号盘拨出，这是系统限制，不是模块故障。
- `SAMPLE_RATE` 会同时传给辅助 APK 和 root 兜底录音；修改后建议重启守护进程。

## 测试命令

以下命令都需要 root，把 `/data/adb/modules/pressguard` 当作模块目录。

| 命令 | 用途 |
|---|---|
| `action.sh status` | 守护进程、辅助 APK、录音心跳和最近日志 |
| `action.sh selftest` | 检查输入设备节点、录音链路、紧急拨号 Activity、UI 控件识别 |
| `action.sh test-record` | 模拟 5 次短按，自动安装辅助 APK、补权限、重启守护进程 |
| `action.sh test-cancel` | 停止测试录音 |
| `action.sh test-alarm-safe` | 模拟 20 次短按，走完整报警流程，但不会点击拨号 |
| `action.sh test-notify` | 直接启动辅助 APK 录音 5 秒，用来判断“没有通知”是 APK 还是守护进程的问题 |
| `action.sh test-record-now` | 不依赖按键和守护进程，直接录 5 秒 |
| `action.sh diagnose` | 输出设备、配置、守护日志、窗口焦点、锁屏状态、拨号解析和 UI dump |
| `action.sh fix-perms` | 重新授予麦克风、通知、前台服务、后台运行等权限 |

第一次部署建议先跑 `selftest`，再跑 `test-alarm-safe`。`test-record` 之后，预期是通知栏出现“正在录音”，`/sdcard/PressGuard/` 里出现 `REC-*.wav`。

## 录音文件

- 目录：`/sdcard/PressGuard/`
- 格式：WAV，单声道，16-bit PCM
- 命名：`REC-yyyyMMdd-HHmmss.wav`
- 不自动删除，不自动上传

录音先在辅助 APK 的私有目录里写入，关闭并修补 WAV 头之后再移动到 `/sdcard/PressGuard/`，避免移动正在写入的文件导致空文件。

如果目录是空的，按顺序检查：

```sh
su -c 'sh /data/adb/modules/pressguard/action.sh status'
su -c 'tail -20 /data/data/com.pressguard.notifier/files/pressguard-app.log'
su -c 'tail -20 /data/adb/pressguard/root-recorder.log'
```

## 常见问题

| 现象 | 先查什么 |
|---|---|
| 守护进程没启动 | 模块是否启用并重启过；跑 `action.sh start` 后看 `stdout.log` |
| 没有 `/sdcard/PressGuard/` | 跑一次 `action.sh test-record`，它会主动创建并打印结果 |
| 看不到录音通知 | 跑 `action.sh test-notify`；允许 PressGuard 通知、后台弹出界面、自启动 |
| 安全测试没跳转 | 跑 `probe-dialer` 和 `diagnose`；允许 PressGuard 后台弹出界面 |
| 录音文件是 0 字节 | 看 `pressguard-app.log` 和 `root-recorder.log`；检查麦克风权限是否被回收 |
| 真实报警没拨出 | 确认 `SAFE_TEST=0`、屏幕能唤醒、紧急拨号盘允许锁屏显示、没有系统 SOS 冲突 |

自动拨号依赖 UI 自动化。不同 ROM 的按钮文案、资源 ID、确认弹窗都可能不同，不能保证 100% 成功。

## 安全与隐私

- 只监听电源键和音量减的 evdev 事件
- 不读取通讯录、短信、位置或通话内容
- 不申请网络权限，不上传任何数据
- 录音只保存在本地
- 报警流程通过系统紧急拨号通道打开界面，不破解锁屏密码，也不绕过锁屏安全机制
- root 权限本身风险很高，请只从可信来源安装模块

## 兼容性

- Android 10+（`minSdk 29`），主要验证 Android 13
- Magisk / KernelSU / APatch
- 小米 / MIUI 做了额外兼容，但不是只支持小米
- 需要设备内核暴露标准 `/dev/input/event*` 电源键事件
- 部分 ROM 的紧急拨号界面无法被 `uiautomator` 读取，此时会使用盲打和 `KEYCODE_CALL` 兜底

MIT License。
