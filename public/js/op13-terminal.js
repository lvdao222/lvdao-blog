(() => {
  const COMMANDS = {
    'uname -r': [['6.6.118-android15-8-o-4k', 'ok']],
    'adb devices': [
      ['List of devices attached'],
      ['R5CT1234ABC\tdevice', 'ok'],
    ],
    'adb shell uname -r': [['6.6.118-android15-8-o-4k', 'ok']],
    'getprop ro.build.version.release': [['17', 'ok']],
    'getprop ro.product.device': [['sun', 'ok']],
    'getprop ro.build.version.security_patch': [['2026-10-01', 'ok']],
    'getprop ro.boot.verifiedbootstate': [['orange', 'warn']],
    id: [['uid=0(root) gid=0(root) groups=0(root) context=u:r:su:s0', 'ok']],
    'su -c id': [['uid=0(root) gid=0(root) groups=0(root) context=u:r:su:s0', 'ok']],
    'ls /proc/hmbird_sched': [
      ['scx_enable  scx_mode  scx_boost  scx_util  scx_floor  scx_uclamp'],
      ['… 32 nodes total', 'muted'],
    ],
    'dmesg | grep hmbird': [['<hmbird_sched>:hmbird enabled finished', 'ok']],
    'cat /proc/version': [
      ['Linux version 6.6.118-android15-8-o-4k (builder@sun) #1 SMP PREEMPT'],
      ['KMI generation 8 · Android 17', 'muted'],
    ],
    'abi-gate --check': [
      ['内核导出符号   : 16447'],
      ['模块导出符号   : 46501'],
      ['待检模块总数   : 1080'],
      ['vendor_boot_ramdisk : 520/520 clean'],
      ['vendor_dlkm        : 464/464 clean'],
      ['system_dlkm        :  96/96  clean'],
      ['module_layout      : 0x4e276f37', 'warn'],
      ['门禁结果            : PASS ✔ 可以刷', 'ok'],
    ],
    help: [
      ['可用命令：'],
      ['  uname -r                             查看内核版本'],
      ['  adb devices                          查看已连接设备'],
      ['  getprop ro.build.version.release     Android 版本'],
      ['  getprop ro.product.device            设备代号'],
      ['  id                                   查看当前权限'],
      ['  ls /proc/hmbird_sched                风驰调度节点'],
      ['  abi-gate --check                     运行 ABI 门禁'],
      ['  clear                                清屏'],
    ],
    'rm -rf /': [
      ['rm: /: Permission denied', 'warn'],
      ['演示模式不会真的删除任何东西。', 'muted'],
    ],
    reboot: [['reboot: Operation not permitted (demo)', 'warn']],
  };

  function normalize(raw) {
    return raw.trim().replace(/\s+/g, ' ');
  }

  function init() {
    document.querySelectorAll('[data-op13-terminal]').forEach((root) => {
      if (root.dataset.op13Ready === 'true') return;
      root.dataset.op13Ready = 'true';

      const out = root.querySelector('[data-op13-out]');
      const form = root.querySelector('[data-op13-form]');
      const input = root.querySelector('[data-op13-input]');
      const hint = root.querySelector('[data-op13-hint]');
      const hintClose = root.querySelector('[data-op13-hint-close]');
      const toggle = root.querySelector('[data-op13-toggle]');
      const toggleLabel = root.querySelector('[data-op13-toggle-label]');
      const expand = root.querySelector('[data-op13-expand]');
      if (!out || !form || !input) return;

      const compactQuery = window.matchMedia('(max-width: 760px)');
      const history = [];
      let historyIndex = 0;

      function setOpen(open) {
        root.classList.toggle('is-open', open);
        if (toggle) toggle.setAttribute('aria-expanded', String(open));
        if (toggleLabel) toggleLabel.textContent = open ? '收起' : '展开';
      }

      if (compactQuery.matches) setOpen(false);
      compactQuery.addEventListener('change', (event) => setOpen(!event.matches));

      function print(text, cls) {
        const line = document.createElement('span');
        line.className = 'op13-line' + (cls ? ' op13-term__' + cls : '');
        line.textContent = text;
        out.appendChild(line);
        out.scrollTop = out.scrollHeight;
      }

      function render(lines) {
        lines.forEach(([text, cls]) => print(text, cls));
      }

      function hideHint() {
        if (hint) hint.hidden = true;
      }

      function run(raw) {
        const cmd = normalize(raw);
        if (!cmd) return;

        hideHint();
        print('sun:/ # ' + cmd, 'cmd');

        if (cmd.toLowerCase() === 'clear') {
          out.replaceChildren();
          print('OnePlus 13 kernel console · 演示模式', 'muted');
          input.value = '';
          return;
        }

        const result = COMMANDS[cmd.toLowerCase()];
        if (result) {
          render(result);
        } else {
          print('sh: ' + cmd + ': not found', 'warn');
          print('输入 help 查看可用命令。', 'muted');
        }

        history.push(cmd);
        historyIndex = history.length;
        input.value = '';
      }

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        run(input.value);
      });

      input.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowUp' && history.length) {
          event.preventDefault();
          historyIndex = Math.max(0, historyIndex - 1);
          input.value = history[historyIndex];
        }
        if (event.key === 'ArrowDown' && history.length) {
          event.preventDefault();
          historyIndex = Math.min(history.length, historyIndex + 1);
          input.value = history[historyIndex] || '';
        }
      });

      hintClose?.addEventListener('click', hideHint);
      toggle?.addEventListener('click', () => {
        const open = !root.classList.contains('is-open');
        setOpen(open);
        if (open) input.focus();
      });
      expand?.addEventListener('click', () => {
        hideHint();
        setOpen(true);
        input.focus();
      });
      root.addEventListener('click', (event) => {
        if (!event.target.closest('button') && root.classList.contains('is-open')) input.focus();
      });
    });
  }

  init();
  document.addEventListener('astro:page-load', init);
})();
