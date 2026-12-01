---
title: 给 OnePlus 13 换个内核，我把过程写成了文档
link: oneplus13-a17-kernel-docs
catalog: true
date: 2026-12-01 21:00:00
description: OnePlus 13 的 Android 17 自定义内核：六个功能真机验证，1080 个厂商模块全过 ABI 门禁，构建过程和踩坑记录都在仓库里。
cover: /img/covers/g07.webp
tags:
  - Android
  - 内核
  - OnePlus 13
  - 开源
categories:
  - 项目
---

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
    <div class="op13-bento__stat"><strong>1080</strong><span>个模块，全部通过检查</span></div>
    <div class="op13-bento__stat"><strong>0</strong><span>处符号 CRC 差异</span></div>
    <a class="op13-bento__link" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs" target="_blank" rel="noopener">GitHub 仓库 <span>↗</span></a>
  </div>
</div>

<strong>这是 OnePlus 13 的 Android 17 自定义内核。</strong>`CPH2653`，内核 `6.6.118`，KMI 8。

六个功能刷进真机逐个验过：BBG、NETFILTER、CCM、UNICODE、HMBIRD、DROID SPACES。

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

SUSFS 和 BakaSU 在。Re:Kernel 去掉了，两套 hook 会打架。

## 编译通过，不等于能开机

手机里有 1080 个厂商模块。每个都会校验版本串、ABI 和符号 CRC，错一个就停在第一屏。

<div class="op13-compare">
  <div class="op13-compare__item">
    <span class="op13-compare__label">看起来没问题</span>
    <strong>Image 编译成功</strong>
    <span class="op13-compare__desc">但模块可能一个都加载不了。</span>
  </div>
  <div class="op13-compare__arrow">→</div>
  <div class="op13-compare__item op13-compare__item--ok">
    <span class="op13-compare__label">真正能刷</span>
    <strong>1080 / 1080 通过</strong>
    <span class="op13-compare__desc">版本串、ABI 和符号 CRC 全部匹配。</span>
  </div>
</div>

所以刷之前先跑门禁：1080 个模块全过才刷。这一版打出来的 <code>module_layout</code> 是 <code>0x4e276f37</code>。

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
        <span class="op13-line op13-term__muted">modules 1080/1080 clean</span>
        <span class="op13-line op13-term__muted">module_layout 0x4e276f37</span>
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

## 没有 Android 17 的内核源码

官方没开这个分支。A17 的机器，内核还是 6.6.118，KMI 还是第 8 代。

做法只有三步：

1. Android 16 公开源码打底
2. 从原厂 A17 的 <code>boot.img</code> 提配置
3. 版本串逐字符对齐

版本可以旧，接口不能错。

## 仓库

<div class="op13-docs">
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BEGINNER.md" target="_blank" rel="noopener"><span class="op13-doc__tag">入门</span><span class="op13-doc__body"><strong>BEGINNER.md</strong><span>内核是什么，刷坏了怎么办。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/BUILD.md" target="_blank" rel="noopener"><span class="op13-doc__tag">动手</span><span class="op13-doc__body"><strong>BUILD.md</strong><span>从 WSL2 到刷机。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/blob/main/docs/PITFALLS.md" target="_blank" rel="noopener"><span class="op13-doc__tag">避坑</span><span class="op13-doc__body"><strong>PITFALLS.md</strong><span>踩过的坑：现象、原因、解法。</span></span><span class="op13-doc__arrow">↗</span></a>
  <a class="op13-doc" href="https://github.com/lvdao222/oneplus13-a17-kernel-docs/tree/main/patches" target="_blank" rel="noopener"><span class="op13-doc__tag">取用</span><span class="op13-doc__body"><strong>patches/</strong><span>补丁和配置片段。</span></span><span class="op13-doc__arrow">↗</span></a>
</div>

仓库：[lvdao222/oneplus13-a17-kernel-docs](https://github.com/lvdao222/oneplus13-a17-kernel-docs)

## 注意

解锁 bootloader 会失去保修，也可能影响银行类 App。刷前备份 boot 分区，确认能进 fastboot。只针对 <code>CPH2653</code> / <code>CPH2653_17.0.0.102</code>，别的机型别照搬。

GPL-3.0。与 OnePlus、OPPO、KernelSU、BakaSU 官方无关。

## 致谢

这份东西基本是把别人的成果拼起来、对上接口、再验证一遍。没有下面这些上游，就没有这个内核。

<div class="op13-thanks">
  <a href="https://github.com/OnePlusOSS/kernel_manifest" target="_blank" rel="noopener"><strong>OnePlusOSS</strong><span>公开内核源码和 manifest</span></a>
  <a href="https://github.com/Baka-SU/BakaSU" target="_blank" rel="noopener"><strong>BakaSU</strong><span>root 和模块管理</span></a>
  <a href="https://gitlab.com/simonpunk/susfs4ksu" target="_blank" rel="noopener"><strong>SUSFS4KSU</strong><span>SUSFS 补丁与源文件</span></a>
  <a href="https://github.com/vc-teahouse/Baseband-guard" target="_blank" rel="noopener"><strong>Baseband-guard</strong><span>BBG 基带保护</span></a>
</div>

另外：BBRv3、ntsync、Unicode 修复分别来自 Linux 上游和各自的作者，`patches/README.md` 里标了每一份补丁的来源和许可。风驰调度是从 OnePlusOSS 公开源码里导出的。

<style>
.op13-gh {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin: 0.2rem 0 1.1rem;
}
.op13-gh__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.op13-gh .op13-gh__badge {
  display: inline-flex;
  overflow: hidden;
  color: hsl(var(--foreground));
  border: 1px solid hsl(var(--border));
  border-radius: 0.35rem;
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.op13-gh .op13-gh__badge:hover {
  border-color: hsl(var(--primary) / 0.55);
  text-decoration: none;
  transform: translateY(-1px);
}
.op13-gh__label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.32rem 0.45rem;
  color: #fff;
  background: #555b64;
}
.op13-gh__label svg {
  width: 0.78rem;
  height: 0.78rem;
  fill: currentColor;
}
.op13-gh__value {
  padding: 0.32rem 0.45rem;
  color: hsl(var(--foreground));
  background: hsl(var(--card));
}
.op13-gh__value--license {
  color: #143a1f;
  background: #9fe6a8;
  font-weight: 700;
}
.op13-gh .op13-gh__open {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.7rem;
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 0.09);
  border: 1px solid hsl(var(--primary) / 0.28);
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.op13-gh .op13-gh__open:hover {
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 0.16);
  border-color: hsl(var(--primary) / 0.45);
  text-decoration: none;
}
.op13-gh__open svg {
  width: 0.9rem;
  height: 0.9rem;
  fill: currentColor;
}
.op13-bento {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 0.8rem;
  margin: 1.5rem 0 1.9rem;
}
.op13-bento__plate {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: 330px;
  overflow: hidden;
  background: #0d2130;
  border-radius: 1.3rem;
  box-shadow: 0 22px 44px -34px rgba(13, 33, 48, 0.7);
}
.op13-bento__art {
  position: absolute;
  inset: 0;
  background: url("/img/covers/g07.webp") center 16% / cover no-repeat;
  transform: scale(1.01);
}
.op13-bento__plate::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(9, 24, 36, 0.04) 32%, rgba(9, 24, 36, 0.86) 100%);
}
.op13-bento__meta {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  padding: 1.35rem 1.4rem;
  color: #fff;
}
.op13-bento__kicker {
  color: rgba(255, 255, 255, 0.78);
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.16em;
}
.op13-bento__name {
  color: #fff;
  font-size: clamp(1.5rem, 2.6vw, 1.95rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.4);
}
.op13-bento__spec {
  color: rgba(255, 255, 255, 0.8);
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.7rem;
  letter-spacing: 0.05em;
}
.op13-bento__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.45rem;
}
.op13-bento__chips span {
  padding: 0.24rem 0.55rem;
  color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 999px;
  font-size: 0.66rem;
  line-height: 1.3;
}
.op13-bento__side {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.op13-bento__stat {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.65rem 1rem;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.7);
  border-radius: 1rem;
  box-shadow: 0 14px 30px -30px rgba(28, 59, 85, 0.55);
}
.op13-bento__stat strong {
  color: hsl(var(--primary));
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1;
}
.op13-bento__stat span {
  color: hsl(var(--muted-foreground));
  font-size: 0.72rem;
  line-height: 1.4;
  text-align: right;
}
.op13-bento .op13-bento__link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.7rem 1rem;
  color: #fff;
  background: hsl(var(--primary));
  border-radius: 1rem;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s ease, filter 0.2s ease;
}
.op13-bento .op13-bento__link:hover {
  color: #fff;
  filter: brightness(1.05);
  text-decoration: none;
  transform: translateY(-1px);
}
.op13-console {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  min-height: 470px;
  margin: 1.8rem 0;
  padding: clamp(0.9rem, 2.4vw, 1.5rem);
  overflow: hidden;
  background:
    linear-gradient(180deg, hsl(var(--card)) 0%, hsl(var(--card) / 0.94) 5%, hsl(var(--card) / 0.5) 15%, transparent 34%),
    linear-gradient(0deg, hsl(var(--card)) 0%, hsl(var(--card) / 0.74) 6%, transparent 20%),
    url("/img/covers/g07.webp") 72% 20% / cover no-repeat,
    hsl(var(--card));
  border-radius: 1.5rem;
  box-shadow: none;
}
.op13-console__tag {
  position: absolute;
  top: 1.05rem;
  right: 1.2rem;
  z-index: 2;
  color: hsl(var(--muted-foreground));
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.14em;
}
.op13-window {
  position: relative;
  z-index: 2;
  max-width: 41rem;
  width: 100%;
  overflow: hidden;
  color: #06212f;
  background: radial-gradient(125% 115% at 24% 46%, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.66) 46%, rgba(255, 255, 255, 0) 82%);
  border: 0;
  border-radius: 1rem;
  box-shadow: none;
}
.op13-window__bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.72rem 0.95rem;
  background: transparent;
  border-bottom: 1px solid rgba(6, 33, 47, 0.14);
}
.op13-window__bar span {
  width: 0.55rem;
  height: 0.55rem;
  background: #4b6474;
  border-radius: 50%;
}
.op13-window__bar span:nth-child(1) {
  background: #ff7a7a;
}
.op13-window__bar span:nth-child(2) {
  background: #ffc46b;
}
.op13-window__bar span:nth-child(3) {
  background: #7fe0b4;
}
.op13-window__bar em {
  margin-left: auto;
  color: rgba(6, 33, 47, 0.6);
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.64rem;
  font-style: normal;
  font-weight: 500;
}
.op13-window__toggle {
  display: none;
  align-items: center;
  gap: 0.2rem;
  margin-left: 0.5rem;
  padding: 0.2rem 0.4rem;
  color: #0a6ea8;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(10, 110, 168, 0.28);
  border-radius: 0.35rem;
  font-size: 0.62rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
}
.op13-window__toggle i {
  font-style: normal;
  transition: transform 0.2s ease;
}
.op13-console.is-open .op13-window__toggle i {
  transform: rotate(180deg);
}
.op13-window__hint {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.55rem 0.5rem 0.85rem;
  color: #07202b;
  background: rgba(169, 240, 228, 0.86);
  font-size: 0.74rem;
  font-weight: 600;
  line-height: 1.4;
}
.op13-window__hint span {
  flex: 1;
}
.op13-window__hint code {
  padding: 0.05em 0.28em;
  color: #07202b;
  background: rgba(7, 32, 43, 0.12);
  font-size: 0.72rem;
}
.op13-window__hint button {
  position: relative;
  z-index: 1;
  width: 1.15rem;
  height: 1.15rem;
  margin: 0;
  padding: 0;
  color: #07202b;
  background: transparent;
  border: 0;
  border-radius: 50%;
  font-size: 0.9rem;
  line-height: 1;
  cursor: pointer;
}
.op13-window__hint button:hover {
  background: rgba(7, 32, 43, 0.14);
}
.op13-window__hint[hidden] {
  display: none;
}
.op13-window__expand {
  display: none;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  margin: 0;
  padding: 0.8rem 0.95rem;
  color: #06212f;
  background: transparent;
  border: 0;
  border-top: 1px solid rgba(6, 33, 47, 0.14);
  font-size: 0.72rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.op13-window__expand span:nth-child(2) {
  flex: 1;
}
.op13-window__screen {
  display: block;
}
.op13-window__out {
  min-height: 12.5rem;
  max-height: 17rem;
  padding: 1rem 1.15rem 0.35rem;
  overflow-y: auto;
  color: #06212f;
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 2;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7), 0 0 12px rgba(255, 255, 255, 0.6);
  scrollbar-width: thin;
  scrollbar-color: rgba(6, 33, 47, 0.28) transparent;
}
.op13-window__out::-webkit-scrollbar {
  width: 4px;
}
.op13-window__out::-webkit-scrollbar-thumb {
  background: rgba(6, 33, 47, 0.28);
  border-radius: 999px;
}
.op13-line {
  display: block;
  min-height: 1.35em;
}
.op13-term__muted {
  color: #33566b;
}
.op13-term__ok {
  color: #06704a;
}
.op13-term__warn {
  color: #8a5200;
}
.op13-term__cmd {
  color: #041722;
  font-weight: 700;
}
.op13-term__prompt {
  color: #0a6ea8;
}
.op13-window__form {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.7rem 1.15rem 0.9rem;
  border-top: 1px solid rgba(6, 33, 47, 0.14);
}
.op13-window__prompt {
  flex: none;
  color: #0a6ea8;
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.86rem;
  font-weight: 700;
}
.op13-window__input {
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0.15rem 0;
  color: #041722;
  background: transparent;
  border: 0;
  border-radius: 0;
  outline: 0;
  box-shadow: none;
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.86rem;
  line-height: 1.7;
  caret-color: #06704a;
}
.op13-window__input::placeholder {
  color: rgba(6, 33, 47, 0.5);
  font-weight: 500;
}
.op13-window__input:focus {
  border: 0;
  outline: 0;
  box-shadow: none;
}
.op13-console__caption {
  margin: -1rem 0 1.6rem;
  color: hsl(var(--muted-foreground));
  font-size: 0.72rem;
  line-height: 1.6;
  text-align: right;
}
.op13-note {
  margin: 1.6rem 0;
  padding: 0.95rem 1.1rem;
  color: hsl(var(--foreground) / 0.88);
  background: hsl(var(--primary) / 0.07);
  border-left: 3px solid hsl(var(--primary));
  border-radius: 0 0.8rem 0.8rem 0;
  font-size: 0.9rem;
  line-height: 1.8;
}
.op13-note strong {
  color: hsl(var(--foreground));
}
.op13-compare {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.75rem;
  align-items: stretch;
  margin: 1.2rem 0 1.4rem;
}
.op13-compare__item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.9rem 1rem;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.75);
  border-radius: 0.9rem;
}
.op13-compare__item--ok {
  background: hsl(var(--primary) / 0.07);
  border-color: hsl(var(--primary) / 0.35);
}
.op13-compare__label {
  color: hsl(var(--muted-foreground));
  font-size: 0.66rem;
  letter-spacing: 0.06em;
}
.op13-compare__item strong {
  color: hsl(var(--foreground));
  font-size: 0.95rem;
}
.op13-compare__desc {
  color: hsl(var(--muted-foreground));
  font-size: 0.76rem;
  line-height: 1.6;
}
.op13-compare__arrow {
  align-self: center;
  color: hsl(var(--muted-foreground));
  font-size: 1.1rem;
}
.op13-features {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 1rem 0 1.2rem;
}
.op13-features span {
  padding: 0.42rem 0.68rem;
  color: hsl(var(--muted-foreground));
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.75);
  border-radius: 999px;
  font-size: 0.75rem;
  line-height: 1.3;
}
.op13-features b {
  color: hsl(var(--primary));
  font-family: ui-monospace, "Cascadia Code", "JetBrains Mono", monospace;
  font-size: 0.68rem;
  font-weight: 700;
}
.op13-proof {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 1rem 0 1.4rem;
}
.op13-proof div {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.85rem 0.95rem;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.7);
  border-radius: 0.85rem;
}
.op13-proof strong {
  color: hsl(var(--primary));
  font-size: 0.85rem;
}
.op13-proof span {
  color: hsl(var(--muted-foreground));
  font-size: 0.73rem;
  line-height: 1.6;
}
.op13-docs {
  display: grid;
  gap: 0.55rem;
  margin: 1rem 0 1.4rem;
}
.op13-doc {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0.8rem;
  align-items: center;
  padding: 0.85rem 1rem;
  color: inherit;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.7);
  border-radius: 0.85rem;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.op13-doc:hover {
  background: hsl(var(--primary) / 0.06);
  border-color: hsl(var(--primary) / 0.4);
  text-decoration: none;
}
.op13-doc__tag {
  padding: 0.35rem 0.45rem;
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 0.1);
  border-radius: 0.35rem;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.op13-doc__body strong {
  display: block;
  color: hsl(var(--foreground));
  font-size: 0.85rem;
}
.op13-doc__body span {
  display: block;
  margin-top: 0.15rem;
  color: hsl(var(--muted-foreground));
  font-size: 0.72rem;
  line-height: 1.5;
}
.op13-doc__arrow {
  color: hsl(var(--muted-foreground));
  font-size: 0.9rem;
}
.op13-thanks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11.5rem, 1fr));
  gap: 0.55rem;
  margin: 0.9rem 0 1.1rem;
}
.op13-thanks a {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem 0.85rem;
  color: inherit;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border) / 0.7);
  border-radius: 0.8rem;
  text-decoration: none;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.op13-thanks a:hover {
  background: hsl(var(--primary) / 0.06);
  border-color: hsl(var(--primary) / 0.4);
  text-decoration: none;
}
.op13-thanks strong {
  color: hsl(var(--primary));
  font-size: 0.8rem;
}
.op13-thanks span {
  color: hsl(var(--muted-foreground));
  font-size: 0.7rem;
  line-height: 1.5;
}
@media (max-width: 760px) {
  .op13-gh {
    gap: 0.45rem;
    margin-bottom: 0.9rem;
  }
  .op13-gh__badges {
    gap: 0.3rem;
  }
  .op13-gh .op13-gh__badge {
    font-size: 0.62rem;
  }
  .op13-gh__label,
  .op13-gh__value {
    padding: 0.28rem 0.38rem;
  }
  .op13-gh__label svg {
    width: 0.7rem;
    height: 0.7rem;
  }
  .op13-gh .op13-gh__open {
    padding: 0.34rem 0.6rem;
    font-size: 0.68rem;
  }
  .op13-bento {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }
  .op13-bento__plate {
    min-height: 230px;
  }
  .op13-bento__meta {
    padding: 1rem 1.05rem;
  }
  .op13-bento__side {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .op13-bento__stat {
    flex: 1 1 30%;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.2rem;
    padding: 0.6rem 0.75rem;
  }
  .op13-bento__stat span {
    text-align: left;
    font-size: 0.65rem;
  }
  .op13-bento__link {
    flex: 1 1 100%;
  }
  .op13-console {
    min-height: 300px;
    padding: 0.7rem 0.7rem 1.6rem;
    background:
      linear-gradient(180deg, hsl(var(--card)) 0%, hsl(var(--card) / 0.92) 6%, hsl(var(--card) / 0.42) 17%, transparent 32%),
      linear-gradient(0deg, hsl(var(--card)) 0%, hsl(var(--card) / 0.72) 5%, transparent 17%),
      url("/img/covers/g07.webp") 66% 12% / cover no-repeat,
      hsl(var(--card));
  }
  .op13-console__tag {
    top: 0.8rem;
    right: 0.9rem;
    font-size: 0.54rem;
  }
  .op13-window {
    max-width: none;
  }
  .op13-window__toggle {
    display: none;
  }
  .op13-console.is-open .op13-window__toggle {
    display: inline-flex;
  }
  .op13-window__screen {
    display: none;
  }
  .op13-window__expand {
    display: flex;
  }
  .op13-console.is-open {
    min-height: 0;
  }
  .op13-console.is-open .op13-window__expand {
    display: none;
  }
  .op13-console.is-open .op13-window__screen {
    display: block;
  }
  .op13-window__out {
    min-height: 0;
    max-height: 13rem;
    padding: 0.8rem 0.85rem 0.3rem;
    font-size: 0.72rem;
    line-height: 1.85;
  }
  .op13-window__hint {
    font-size: 0.68rem;
  }
  .op13-window__prompt,
  .op13-window__input {
    font-size: 0.74rem;
  }
  .op13-compare,
  .op13-proof {
    grid-template-columns: 1fr;
  }
  .op13-thanks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.45rem;
  }
  .op13-thanks a {
    padding: 0.6rem 0.7rem;
  }
  .op13-thanks strong {
    font-size: 0.74rem;
  }
  .op13-thanks span {
    font-size: 0.65rem;
  }
  .op13-compare__arrow {
    display: none;
  }
}
.dark .op13-window {
  color: #eaf6ff;
  background: radial-gradient(125% 115% at 24% 46%, rgba(6, 22, 34, 0.86) 0%, rgba(6, 22, 34, 0.66) 48%, rgba(6, 22, 34, 0) 84%);
}
.dark .op13-window__bar,
.dark .op13-window__form {
  border-color: rgba(234, 246, 255, 0.16);
}
.dark .op13-window__bar em {
  color: rgba(234, 246, 255, 0.62);
}
.dark .op13-window__out {
  color: #eaf6ff;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.75);
  scrollbar-color: rgba(234, 246, 255, 0.3) transparent;
}
.dark .op13-window__out::-webkit-scrollbar-thumb {
  background: rgba(234, 246, 255, 0.3);
}
.dark .op13-term__muted {
  color: #a9c6d8;
}
.dark .op13-term__ok {
  color: #8cf3c4;
}
.dark .op13-term__warn {
  color: #ffd08a;
}
.dark .op13-term__cmd {
  color: #ffffff;
}
.dark .op13-term__prompt,
.dark .op13-window__prompt {
  color: #7ce7ff;
}
.dark .op13-window__input {
  color: #ffffff;
  caret-color: #8cf3c4;
}
.dark .op13-window__input::placeholder {
  color: rgba(234, 246, 255, 0.48);
}
.dark .op13-window__expand {
  color: #eaf6ff;
  border-color: rgba(234, 246, 255, 0.16);
}
.dark .op13-window__toggle {
  color: #9ff0e2;
  background: rgba(140, 243, 196, 0.12);
  border-color: rgba(140, 243, 196, 0.3);
}
@media (prefers-reduced-motion: reduce) {
  .op13-bento__link,
  .op13-doc,
  .op13-window__toggle i {
    transition: none;
  }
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
