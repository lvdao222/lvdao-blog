const PARAM = 'type';
const FILTERS = new Set(['post', 'update', 'site']);

function writeTypeParam(filter: string): void {
  const url = new URL(window.location.href);
  if (filter === 'all') url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, filter);
  // Keep the ClientRouter's history state (index, scroll) on the current entry.
  window.history.replaceState(window.history.state, '', url);
}

/**
 * History type filter: `?type=post|update|site` narrows the timeline and recounts each year.
 * Without JavaScript the full list stays visible.
 */
export function setupHistoryFilter(): void {
  let dispose: (() => void) | undefined;
  function init(): void {
    dispose?.();
    const root = document.querySelector<HTMLElement>('[data-history-root]');
    const buttons = [...(root?.querySelectorAll<HTMLButtonElement>('[data-history-filter]') ?? [])];
    if (!root || !buttons.length) return;

    const controller = new AbortController();
    const years = [...root.querySelectorAll<HTMLElement>('[data-history-year]')];

    const apply = (filter: string) => {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String((button.dataset.historyFilter ?? 'all') === filter));
      }
      for (const year of years) {
        let visible = 0;
        for (const item of year.querySelectorAll<HTMLElement>('[data-history-item]')) {
          item.hidden = filter !== 'all' && item.dataset.kind !== filter;
          if (!item.hidden) visible++;
        }
        year.hidden = visible === 0;
        const count = year.querySelector<HTMLElement>('[data-history-count]');
        if (count) count.textContent = count.dataset.countTemplate?.replace('#', String(visible)) ?? '';
      }
    };

    const requested = new URLSearchParams(window.location.search).get(PARAM) ?? 'all';
    apply(FILTERS.has(requested) ? requested : 'all');

    root.addEventListener(
      'click',
      (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLButtonElement>('[data-history-filter]');
        if (!button) return;
        const filter = button.dataset.historyFilter ?? 'all';
        apply(filter);
        writeTypeParam(filter);
      },
      { signal: controller.signal },
    );
    dispose = () => controller.abort();
  }

  if (document.readyState !== 'loading') init();
  document.addEventListener('astro:page-load', init);
  document.addEventListener('astro:before-swap', () => {
    dispose?.();
    dispose = undefined;
  });
}
