---
title: 给 OnePlus 13 换个内核：Android 17 的三条管理器路线
link: oneplus13-a17-kernel-docs
catalog: true
date: 2026-12-01 21:00:00
updated: 2026-12-14 12:00:00
history:
  - date: 2026-12-14 12:00:00
    note: 补充 BakaSU、SukiSU Nova、FinaSU 三条管理器路线，ABI 门禁模块数更新为 1082，并同步 SukiSU 的 BBG 冲突与 FinaSU 验证结果。
description: OnePlus 13 的 Android 17 自定义内核：BakaSU、SukiSU Nova、FinaSU 三条管理器路线，六个功能真机验证，1082 个厂商模块全过 ABI 门禁。
cover: /img/covers/g07.webp
tags:
  - Android
  - 内核
  - OnePlus 13
  - 开源
categories:
  - 项目
---

社区里目前没见到把 A17 本地编译这条路完整走通的记录——教程不少，但真正过了 ABI 门禁、刷进真机验证过的基本找不到。自己上一次也失败过，这次总算跑通了，把过程整理成了文档。

<div class="op13-gh" data-op13-gh>
  <div class="op13-gh__badges">
    <a class="op13-gh__badge" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/LICENSE" target="_blank" rel="noopener">
      <span class="op13-gh__label">license</span>
      <span class="op13-gh__value op13-gh__value--license">GPL-3.0</span>
    </a>
    <a class="op13-gh__badge" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/stargazers" target="_blank" rel="noopener">
      <span class="op13-gh__label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/></svg>Stars</span>
      <span class="op13-gh__value" data-gh-stars>1</span>
    </a>
    <a class="op13-gh__badge" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/forks" target="_blank" rel="noopener">
      <span class="op13-gh__label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z"/></svg>Forks</span>
      <span class="op13-gh__value" data-gh-forks>0</span>
    </a>
    <a class="op13-gh__badge" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/issues" target="_blank" rel="noopener">
      <span class="op13-gh__label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/></svg>Issues</span>
      <span class="op13-gh__value" data-gh-issues>0</span>
    </a>
  </div>
  <a class="op13-gh__open" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs" target="_blank" rel="noopener">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>
    GitHub 仓库 <span aria-hidden="true">↗</span>
  </a>
</div>

<div class="op13-bento">
  <div class="op13-bento__plate">
    <div class="op13-bento__art" aria-hidden="true"></div>
    <div class="op13-bento__meta">
      <span class="op13-bento__kicker">项目速览 / 内核</span>
      <strong class="op13-bento__name">OnePlus 13</strong>
      <span class="op13-bento__spec">CPH2653 · sun · SM8750</span>
      <div class="op13-bento__chips">
        <span>Android 17</span>
        <span>KMI 8</span>
        <span>6.6.118</span>
      </div>
    </div>
  </div>
  <div class="op13-bento__side">
    <div class="op13-bento__stat"><strong>6</strong><span>个功能，真机实测可用</span></div>
    <div class="op13-bento__stat"><strong>1082</strong><span>个模块，全部通过检查</span></div>
    <div class="op13-bento__stat"><strong>3</strong><span>条管理器路线，分别验证</span></div>
    <a class="op13-bento__link" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs" target="_blank" rel="noopener">GitHub 仓库 <span>↗</span></a>
  </div>
</div>

<strong>这是 OnePlus 13 的 Android 17 自定义内核。</strong>`CPH2653`，内核 `6.6.118`，KMI 8。

六个功能刷进真机逐个验过：BBG、NETFILTER、CCM、UNICODE、HMBIRD、DROID SPACES。BakaSU、SukiSU Nova、FinaSU 三条管理器路线也都分别上机跑过。

<div class="op13-note"><strong>仓库里是整个过程。</strong>补丁、配置、ABI 门禁、踩过的坑。没有成品刷机包。</div>

## 六个功能

<div class="op13-features">
  <span><b>BBG</b> 拦截关键分区写入</span>
  <span><b>NETFILTER</b> 网络规则和 IPv6 NAT</span>
  <span><b>CCM</b> BBRv3 拥塞控制</span>
  <span><b>UNICODE</b> 修复不可见字符绕过</span>
  <span><b>HMBIRD</b> 风驰调度</span>
  <span><b>DROID SPACES</b> 跑 Linux 容器</span>
</div>

SUSFS v2.4.0 和 Re:Kernel 都在。一次只编一个管理器：BakaSU、SukiSU Nova、FinaSU。

## 三条管理器路线

三套驱动都会占用内核树里的 `drivers/kernelsu`，所以不要把它们塞进同一棵树。每条路线准备一个独立源码树，切换时只是换目录编译。

| 管理器 | 官方集成 | Hook / SUSFS | 状态 |
|---|---|---|---|
| BakaSU | `Baka-SU/BakaSU` 官方 `kernel/setup.sh` | SUSFS inline | 35294 真机通过；35307 构建与 ABI 通过 |
| SukiSU Nova | `SukiSU-Nova/SukiSU-Nova` 官方 `kernel/setup.sh` + `builtin-new` | SUSFS inline | 2026-12-12 开机、root、功能通过；**BBG 关闭** |
| FinaSU | `LyraVoid/FinaSU` 官方 `kernel/setup.sh` + builtin 集成 | Tracepoint + SUSFS | 2026-12-12 全项真机通过（含 BBG） |

SukiSU 的 BBG 不是编译失败，而是它的 `file_permission` LSM hook 替换会绕过后面的 BBG hook。需要 BBG 就选 BakaSU 或 FinaSU；SukiSU 教程里明确关闭 BBG。

## 编译通过，不等于能开机

手机里有 1082 个厂商模块。每个都会校验版本串、ABI 和符号 CRC，错一个就停在第一屏。

<div class="op13-compare">
  <div class="op13-compare__item">
    <span class="op13-compare__label">看起来没问题</span>
    <strong>Image 编译成功</strong>
    <span class="op13-compare__desc">但模块可能一个都加载不了。</span>
  </div>
  <div class="op13-compare__arrow">→</div>
  <div class="op13-compare__item op13-compare__item--ok">
    <span class="op13-compare__label">真正能刷</span>
    <strong>1082 / 1082 通过</strong>
    <span class="op13-compare__desc">版本串、ABI 和符号 CRC 全部匹配。</span>
  </div>
</div>

所以刷之前先跑门禁：1082 个模块全过才刷。这一版 BakaSU 和 FinaSU 都打到了 1082 / 1082，具体 <code>module_layout</code> 以每次构建产物为准。

下面几条命令可以点着玩，不连设备。

<div class="op13-console" data-op13-terminal aria-label="可交互的 Android 命令演示终端">
  <span class="op13-console__tag">猫羽雫 · DEMO TERMINAL</span>
  <div class="op13-window">
    <div class="op13-window__bar">
      <span></span><span></span><span></span>
      <em>sun:/ #</em>
      <button class="op13-window__toggle" data-op13-toggle type="button" aria-expanded="false">
        <span data-op13-toggle-label>展开</span><i aria-hidden="true">⌄</i>
      </button>
    </div>
    <div class="op13-window__hint" data-op13-hint>
      <span>这里可以玩：点一下终端，输入 <code>help</code> 试试。</span>
      <button type="button" data-op13-hint-close aria-label="关闭提示">×</button>
    </div>
    <button class="op13-window__expand" data-op13-expand type="button">
      <span class="op13-window__prompt">sun:/ #</span>
      <span>点这里展开终端</span>
      <span aria-hidden="true">⌄</span>
    </button>
    <div class="op13-window__screen">
      <div class="op13-window__out" data-op13-out aria-live="polite">
        <span class="op13-line op13-term__muted">OnePlus 13 kernel console · 演示模式</span>
        <span class="op13-line"><span class="op13-term__prompt">$</span> uname -r</span>
        <span class="op13-line op13-term__ok">6.6.118-android15-8-o-4k</span>
        <span class="op13-line"><span class="op13-term__prompt">$</span> abi-gate --check</span>
        <span class="op13-line op13-term__muted">modules 1082/1082 clean</span>
        <span class="op13-line op13-term__muted">module_layout match</span>
        <span class="op13-line op13-term__ok">PASS ✔ 可以刷</span>
      </div>
      <form class="op13-window__form" data-op13-form>
        <span class="op13-window__prompt">sun:/ #</span>
        <input class="op13-window__input" data-op13-input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="敲 help 看看能做什么" aria-label="输入 Android 命令">
      </form>
    </div>
  </div>
</div>

<p class="op13-console__caption">纯前端演示，不会真的执行命令，也不会连接任何设备。</p>

## 踩过的坑

<details class="op13-fold">
<summary>没有 Android 17 的内核源码——怎么解决的</summary>

官方没开这个分支。A17 的机器，内核还是 6.6.118，KMI 还是第 8 代。

做法只有三步：

1. Android 16 公开源码打底
2. 从原厂 A17 的 <code>boot.img</code> 提配置
3. 版本串逐字符对齐

版本可以旧，接口不能错。版本串、符号 CRC、模块路径三处但凡有一位没对齐，整机都停在第一屏。对齐版本串那几天最费工夫——没有现成参照，只能拆开两份 oot.img 逐段对比、改一次刷一次，错一位就直接停在开机画面重来。

</details>

## 已验证结果

| 管理器 | 驱动 / 管理器版本 | 结果 |
|---|---|---|
| BakaSU | `dca70aef` / 35307；35294 已上机 | 35307 构建与 ABI 1082/1082 通过；35294 六项功能真机通过 |
| SukiSU Nova | `5a3ec414` / `com.sukisu.nova` v3.0.0（UAPI 6） | 开机、root、SUSFS v2.4.0 inline、lz4kd、Re-Kernel、NETFILTER/BBR3/HMBIRD/DROID SPACES 通过；BBG 不启用 |
| FinaSU | `e2be5f05` / `me.yuki.fina` v2.0.2（33394-7） | 开机、root、六项功能、SUSFS v2.4.0、lz4kd、Re-Kernel、重启保持、ABI 1082/1082 全部通过 |

以上是这台 OnePlus 13 的实测结果，不代表其他机型或其他固件版本。

## 仓库

<div class="op13-docs">
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BEGINNER.md" target="_blank" rel="noopener"><span class="op13-doc__tag">入门</span><span class="op13-doc__body"><strong>BEGINNER.md</strong><span>内核是什么，刷坏了怎么办。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/MANAGERS.md" target="_blank" rel="noopener"><span class="op13-doc__tag">选型</span><span class="op13-doc__body"><strong>MANAGERS.md</strong><span>三套管理器的来源、集成与能力对比。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BUILD.md" target="_blank" rel="noopener"><span class="op13-doc__tag">动手</span><span class="op13-doc__body"><strong>BUILD.md</strong><span>从 WSL2 到刷机。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BUILD-BAKASU.md" target="_blank" rel="noopener"><span class="op13-doc__tag">BakaSU</span><span class="op13-doc__body"><strong>BUILD-BAKASU.md</strong><span>BakaSU 专用步骤。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BUILD-SUKISU.md" target="_blank" rel="noopener"><span class="op13-doc__tag">SukiSU</span><span class="op13-doc__body"><strong>BUILD-SUKISU.md</strong><span>SukiSU Nova 专用步骤。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BUILD-FINASU.md" target="_blank" rel="noopener"><span class="op13-doc__tag">FinaSU</span><span class="op13-doc__body"><strong>BUILD-FINASU.md</strong><span>FinaSU 专用步骤。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/PITFALLS.md" target="_blank" rel="noopener"><span class="op13-doc__tag">避坑</span><span class="op13-doc__body"><strong>PITFALLS.md</strong><span>踩过的坑：现象、原因、解法。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/tree/main/patches" target="_blank" rel="noopener"><span class="op13-doc__tag">取用</span><span class="op13-doc__body"><strong>patches/</strong><span>补丁和配置片段。</span></span><span class="op13-doc__arrow">↗</span></a>
</div>

仓库：[lvdao222/oneplus13-a17-kernel-docs](https://github.com/lvdao222/oneplus13-a17-kernel-docs)

## 注意

解锁 bootloader 会失去保修，也可能影响银行类 App。刷前备份 boot 分区，确认能进 fastboot。只针对 <code>CPH2653</code> / <code>CPH2653_17.0.0.102</code>，别的机型别照搬。一次只编一个管理器；SukiSU 路线不要开 BBG。

GPL-3.0。与 OnePlus、OPPO、KernelSU、BakaSU、SukiSU、FinaSU 官方均无关联。

## 致谢

这份东西基本是把别人的成果拼起来、对上接口、再验证一遍。没有下面这些上游，就没有这个内核。

<div class="op13-thanks">
  <a href="https://github.com/OnePlusOSS/kernel_manifest" target="_blank" rel="noopener"><strong>OnePlusOSS</strong><span>公开内核源码和 manifest</span></a>
  <a href="https://github.com/Baka-SU/BakaSU" target="_blank" rel="noopener"><strong>BakaSU</strong><span>root 和模块管理</span></a>
  <a href="https://github.com/SukiSU-Nova/SukiSU-Nova" target="_blank" rel="noopener"><strong>SukiSU Nova</strong><span>另一条管理器路线</span></a>
  <a href="https://github.com/LyraVoid/FinaSU" target="_blank" rel="noopener"><strong>FinaSU</strong><span>Tracepoint + SUSFS</span></a>
  <a href="https://gitlab.com/simonpunk/susfs4ksu" target="_blank" rel="noopener"><strong>SUSFS4KSU</strong><span>SUSFS 补丁与源文件</span></a>
  <a href="https://github.com/vc-teahouse/Baseband-guard" target="_blank" rel="noopener"><strong>Baseband-guard</strong><span>BBG 基带保护</span></a>
</div>

另外：BBRv3、ntsync、Unicode 修复分别来自 Linux 上游和各自的作者，`patches/README.md` 里标了每一份补丁的来源和许可。风驰调度是从 OnePlusOSS 公开源码里导出的。

<style>
.op13-gh { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; margin: 0.2rem 0 1.1rem; }
.op13-gh__badges { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; }
.op13-gh .op13-gh__badge { display: inline-flex; overflow: hidden; color: hsl(var(--foreground)); border: 1px solid hsl(var(--border)); border-radius: 0.4rem; font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.7rem; font-weight: 600; line-height: 1; text-decoration: none; transition: border-color 0.15s ease, transform 0.15s ease; }
.op13-gh .op13-gh__badge:hover { border-color: #5aafe8; transform: translateY(-1px); text-decoration: none; }
.op13-gh__label { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.32rem 0.5rem; color: hsl(var(--muted-foreground)); background: hsl(var(--muted) / 0.5); }
.op13-gh__label svg { width: 0.78rem; height: 0.78rem; fill: currentColor; }
.op13-gh__value { padding: 0.32rem 0.5rem; color: hsl(var(--foreground)); background: hsl(var(--card)); font-weight: 700; }
.op13-gh__value--license { color: #1b3a66; background: #eaf5fc; }
.op13-gh .op13-gh__open { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.42rem 0.75rem; color: #fff; background: #2c6fb0; border-radius: 0.4rem; font-size: 0.74rem; font-weight: 700; text-decoration: none; transition: filter 0.15s ease; }
.op13-gh .op13-gh__open:hover { filter: brightness(1.08); color: #fff; text-decoration: none; }
.op13-gh__open svg { width: 0.9rem; height: 0.9rem; fill: currentColor; }

.op13-bento { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 0.8rem; margin: 1.5rem 0 1.9rem; }
.op13-bento__plate { position: relative; display: flex; align-items: flex-end; min-height: 300px; overflow: hidden; background: linear-gradient(155deg, #5aafe8 0%, #1b3a66 100%); border-radius: 1rem; border: 1px solid #bfe0f7; }
.op13-bento__art { position: absolute; inset: 0; background: url("/img/covers/g07.webp") center 16% / cover no-repeat; opacity: 0.4; mix-blend-mode: luminosity; }
.op13-bento__plate::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11, 35, 64, 0) 0%, rgba(11, 35, 64, 0.88) 80%); }
.op13-bento__meta { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 0.32rem; padding: 1.3rem 1.35rem; color: #fff; }
.op13-bento__kicker { color: rgba(255, 255, 255, 0.78); font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.64rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
.op13-bento__name { color: #fff; font-size: clamp(1.5rem, 2.6vw, 1.95rem); font-weight: 800; letter-spacing: -0.02em; line-height: 1.2; }
.op13-bento__spec { color: rgba(255, 255, 255, 0.82); font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.7rem; letter-spacing: 0.04em; }
.op13-bento__chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.45rem; }
.op13-bento__chips span { padding: 0.24rem 0.55rem; color: #fff; background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 0.4rem; font-size: 0.66rem; line-height: 1.3; }
.op13-bento__side { display: flex; flex-direction: column; gap: 0.55rem; }
.op13-bento__stat { display: flex; flex: 1; align-items: center; justify-content: space-between; gap: 0.6rem; padding: 0.65rem 1rem; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.75rem; }
.op13-bento__stat strong { color: #2c6fb0; font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 1.35rem; font-weight: 800; line-height: 1; }
.op13-bento__stat span { color: hsl(var(--muted-foreground)); font-size: 0.72rem; line-height: 1.4; text-align: right; }
.op13-bento .op13-bento__link { display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0.7rem 1rem; color: #fff; background: #1b3a66; border-radius: 0.75rem; font-size: 0.78rem; font-weight: 700; text-decoration: none; transition: filter 0.15s ease, transform 0.15s ease; }
.op13-bento .op13-bento__link:hover { color: #fff; filter: brightness(1.12); text-decoration: none; transform: translateY(-1px); }

.op13-console { position: relative; margin: 1.8rem 0; padding: 0; overflow: hidden; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.9rem; }
.op13-console__tag { position: absolute; top: 0.9rem; right: 1.1rem; z-index: 2; color: hsl(var(--muted-foreground)); font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.6rem; font-weight: 600; letter-spacing: 0.14em; }
.op13-window { position: relative; width: 100%; color: hsl(var(--foreground)); background: transparent; }
.op13-window__bar { display: flex; align-items: center; gap: 0.4rem; padding: 0.7rem 0.95rem; background: hsl(var(--muted) / 0.4); border-bottom: 1px solid hsl(var(--border)); }
.op13-window__bar span { width: 0.55rem; height: 0.55rem; background: #1a1a22; border-radius: 50%; }
.op13-window__bar span:nth-child(1) { background: #1a1a22; }
.op13-window__bar span:nth-child(2) { background: #fff; border: 1px solid hsl(var(--border)); }
.op13-window__bar span:nth-child(3) { background: #5aafe8; }
.op13-window__bar em { margin-left: auto; color: hsl(var(--muted-foreground)); font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.64rem; font-style: normal; font-weight: 500; }
.op13-window__toggle { display: none; align-items: center; gap: 0.2rem; margin-left: 0.5rem; padding: 0.2rem 0.4rem; color: #2c6fb0; background: #eaf5fc; border: 1px solid #bfe0f7; border-radius: 0.35rem; font-size: 0.62rem; font-weight: 600; line-height: 1.2; white-space: nowrap; cursor: pointer; }
.op13-window__toggle i { font-style: normal; transition: transform 0.2s ease; }
.op13-console.is-open .op13-window__toggle i { transform: rotate(180deg); }
.op13-window__hint { display: flex; align-items: center; gap: 0.45rem; padding: 0.5rem 0.55rem 0.5rem 0.85rem; color: #0b2340; background: #a9def0; font-size: 0.74rem; font-weight: 600; line-height: 1.4; }
.op13-window__hint span { flex: 1; }
.op13-window__hint code { padding: 0.05em 0.28em; color: #0b2340; background: rgba(11, 35, 64, 0.12); font-size: 0.72rem; }
.op13-window__hint button { position: relative; z-index: 1; width: 1.15rem; height: 1.15rem; margin: 0; padding: 0; color: #0b2340; background: transparent; border: 0; border-radius: 50%; font-size: 0.9rem; line-height: 1; cursor: pointer; }
.op13-window__hint button:hover { background: rgba(11, 35, 64, 0.14); }
.op13-window__hint[hidden] { display: none; }
.op13-window__expand { display: none; align-items: center; gap: 0.5rem; width: 100%; margin: 0; padding: 0.8rem 0.95rem; color: hsl(var(--foreground)); background: transparent; border: 0; border-top: 1px solid hsl(var(--border)); font-size: 0.72rem; font-weight: 600; text-align: left; cursor: pointer; }
.op13-window__expand span:nth-child(2) { flex: 1; }
.op13-window__screen { display: block; }
.op13-window__out { min-height: 12.5rem; max-height: 17rem; padding: 1rem 1.15rem 0.35rem; overflow-y: auto; color: hsl(var(--foreground)); font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.86rem; font-weight: 500; line-height: 2; scrollbar-width: thin; scrollbar-color: hsl(var(--border)) transparent; }
.op13-window__out::-webkit-scrollbar { width: 4px; }
.op13-window__out::-webkit-scrollbar-thumb { background: hsl(var(--border)); border-radius: 999px; }
.op13-line { display: block; min-height: 1.35em; }
.op13-term__muted { color: hsl(var(--muted-foreground)); }
.op13-term__ok { color: #1f8f5f; }
.op13-term__warn { color: #b9791a; }
.op13-term__cmd { color: hsl(var(--foreground)); font-weight: 700; }
.op13-term__prompt { color: #2c6fb0; }
.op13-window__form { display: flex; align-items: center; gap: 0.5rem; margin: 0; padding: 0.7rem 1.15rem 0.9rem; border-top: 1px solid hsl(var(--border)); }
.op13-window__prompt { flex: none; color: #2c6fb0; font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.86rem; font-weight: 700; }
.op13-window__input { width: 100%; min-width: 0; margin: 0; padding: 0.15rem 0; color: hsl(var(--foreground)); background: transparent; border: 0; border-radius: 0; outline: 0; box-shadow: none; font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.86rem; line-height: 1.7; caret-color: #1f8f5f; }
.op13-window__input::placeholder { color: hsl(var(--muted-foreground)); font-weight: 500; }
.op13-window__input:focus { border: 0; outline: 0; box-shadow: none; }
.op13-console__caption { margin: -1rem 0 1.6rem; color: hsl(var(--muted-foreground)); font-size: 0.72rem; line-height: 1.6; text-align: right; }

.op13-note { margin: 1.6rem 0; padding: 0.95rem 1.1rem; color: hsl(var(--foreground) / 0.88); background: hsl(var(--muted) / 0.3); border-left: 3px solid #2c6fb0; border-radius: 0 0.75rem 0.75rem 0; font-size: 0.9rem; line-height: 1.8; }
.op13-note strong { color: hsl(var(--foreground)); }

.op13-fold { margin: 1.1rem 0; padding: 0; border: 1px solid hsl(var(--border)); border-radius: 0.8rem; background: hsl(var(--card)); overflow: hidden; }
.op13-fold summary { list-style: none; cursor: pointer; padding: 0.85rem 1.05rem; display: flex; align-items: center; gap: 0.5rem; color: #2c6fb0; font-weight: 700; font-size: 0.9rem; }
.op13-fold summary::before { content: "+"; font-weight: 800; color: #2c6fb0; }
.op13-fold[open] summary::before { content: "\2212"; }
.op13-fold summary::-webkit-details-marker { display: none; }
.op13-fold > :not(summary) { padding: 0 1.05rem 1.05rem; }
.op13-fold summary:hover { background: hsl(var(--muted) / 0.3); }

.op13-compare { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 0.75rem; align-items: stretch; margin: 1.2rem 0 1.4rem; }
.op13-compare__item { display: flex; flex-direction: column; gap: 0.25rem; padding: 0.9rem 1rem; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.75rem; }
.op13-compare__item--ok { background: #eaf5fc; border-color: #5aafe8; }
.op13-compare__label { color: hsl(var(--muted-foreground)); font-size: 0.66rem; letter-spacing: 0.06em; }
.op13-compare__item strong { color: hsl(var(--foreground)); font-size: 0.95rem; }
.op13-compare__desc { color: hsl(var(--muted-foreground)); font-size: 0.76rem; line-height: 1.6; }
.op13-compare__arrow { align-self: center; color: hsl(var(--muted-foreground)); font-size: 1.1rem; }

.op13-features { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 1rem 0 1.2rem; }
.op13-features span { padding: 0.42rem 0.68rem; color: hsl(var(--muted-foreground)); background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 999px; font-size: 0.75rem; line-height: 1.3; }
.op13-features b { color: #2c6fb0; font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace; font-size: 0.68rem; font-weight: 700; }

.op13-proof { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; margin: 1rem 0 1.4rem; }
.op13-proof div { display: flex; flex-direction: column; gap: 0.25rem; padding: 0.85rem 0.95rem; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.75rem; }
.op13-proof strong { color: #2c6fb0; font-size: 0.85rem; }
.op13-proof span { color: hsl(var(--muted-foreground)); font-size: 0.73rem; line-height: 1.6; }

.op13-docs { display: grid; gap: 0.55rem; margin: 1rem 0 1.4rem; }
.op13-doc { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 0.8rem; align-items: center; padding: 0.85rem 1rem; color: inherit; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.75rem; text-decoration: none; transition: background 0.15s ease, border-color 0.15s ease; }
.op13-doc:hover { background: hsl(var(--muted) / 0.3); border-color: #5aafe8; text-decoration: none; }
.op13-doc__tag { padding: 0.35rem 0.45rem; color: #2c6fb0; background: #eaf5fc; border-radius: 0.35rem; font-size: 0.62rem; font-weight: 700; letter-spacing: 0.06em; white-space: nowrap; }
.op13-doc__body strong { display: block; color: hsl(var(--foreground)); font-size: 0.85rem; }
.op13-doc__body span { display: block; margin-top: 0.15rem; color: hsl(var(--muted-foreground)); font-size: 0.72rem; line-height: 1.5; }
.op13-doc__arrow { color: hsl(var(--muted-foreground)); font-size: 0.9rem; }

.op13-thanks { display: grid; grid-template-columns: repeat(auto-fit, minmax(11.5rem, 1fr)); gap: 0.55rem; margin: 0.9rem 0 1.1rem; }
.op13-thanks a { display: flex; flex-direction: column; gap: 0.15rem; padding: 0.7rem 0.85rem; color: inherit; background: hsl(var(--card)); border: 1px solid hsl(var(--border)); border-radius: 0.7rem; text-decoration: none; transition: background 0.15s ease, border-color 0.15s ease; }
.op13-thanks a:hover { background: hsl(var(--muted) / 0.3); border-color: #5aafe8; text-decoration: none; }
.op13-thanks strong { color: #2c6fb0; font-size: 0.8rem; }
.op13-thanks span { color: hsl(var(--muted-foreground)); font-size: 0.7rem; line-height: 1.5; }

@media (max-width: 760px) {
  .op13-gh { gap: 0.45rem; margin-bottom: 0.9rem; }
  .op13-gh__badges { gap: 0.3rem; }
  .op13-gh .op13-gh__badge { font-size: 0.62rem; }
  .op13-gh__label, .op13-gh__value { padding: 0.28rem 0.38rem; }
  .op13-gh__label svg { width: 0.7rem; height: 0.7rem; }
  .op13-gh .op13-gh__open { padding: 0.34rem 0.6rem; font-size: 0.68rem; }
  .op13-bento { grid-template-columns: 1fr; gap: 0.6rem; }
  .op13-bento__plate { min-height: 220px; }
  .op13-bento__meta { padding: 1rem 1.05rem; }
  .op13-bento__side { flex-direction: row; flex-wrap: wrap; }
  .op13-bento__stat { flex: 1 1 30%; flex-direction: column; align-items: flex-start; gap: 0.2rem; padding: 0.6rem 0.75rem; }
  .op13-bento__stat span { text-align: left; font-size: 0.65rem; }
  .op13-bento__link { flex: 1 1 100%; }
  .op13-console__tag { top: 0.8rem; right: 0.9rem; font-size: 0.54rem; }
  .op13-window__toggle { display: none; }
  .op13-console.is-open .op13-window__toggle { display: inline-flex; }
  .op13-window__screen { display: none; }
  .op13-window__expand { display: flex; }
  .op13-console.is-open .op13-window__expand { display: none; }
  .op13-console.is-open .op13-window__screen { display: block; }
  .op13-window__out { min-height: 0; max-height: 13rem; padding: 0.8rem 0.85rem 0.3rem; font-size: 0.72rem; line-height: 1.85; }
  .op13-window__hint { font-size: 0.68rem; }
  .op13-window__prompt, .op13-window__input { font-size: 0.74rem; }
  .op13-compare, .op13-proof { grid-template-columns: 1fr; }
  .op13-thanks { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.45rem; }
  .op13-thanks a { padding: 0.6rem 0.7rem; }
  .op13-thanks strong { font-size: 0.74rem; }
  .op13-thanks span { font-size: 0.65rem; }
  .op13-compare__arrow { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .op13-bento__link, .op13-doc, .op13-window__toggle i { transition: none; }
}
</style>

<script is:inline>
  (() => {
    const REPO = 'lvdao222/oneplus13-a17-kernel-docs';

    function compact(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return null;
      if (value < 1000) return String(value);
      return (value / 1000).toFixed(value < 10000 ? 1 : 0).replace(/\.0$/, '') + 'k';
    }

    function paint(root, data) {
      const fields = {
        stars: data.stargazers_count,
        forks: data.forks_count,
        issues: data.open_issues_count,
      };
      for (const [key, value] of Object.entries(fields)) {
        const el = root.querySelector('[data-gh-' + key + ']');
        const text = compact(value);
        if (el && text !== null) el.textContent = text;
      }
    }

    function load() {
      const root = document.querySelector('[data-op13-gh]');
      if (!root || root.dataset.ghReady === 'true') return;
      root.dataset.ghReady = 'true';
      fetch('https://api.github.com/repos/' + REPO, {
        headers: { Accept: 'application/vnd.github+json' },
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (data && typeof data === 'object') paint(root, data);
        })
        .catch(() => {});
    }

    if (document.readyState !== 'loading') load();
    document.addEventListener('astro:page-load', load);
  })();
</script>

<script src="/js/op13-terminal.js" defer></script>




