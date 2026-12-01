'use client';

/*
 * Pagination for a long list: "showing x-y of n", a page size choice, previous
 * and next buttons and numbered pages with ellipses. It is a labelled <nav>;
 * the current page carries aria-current. The parent owns the page and size
 * (kept in the address by useQueryParam).
 */

import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE } from '@/lib/i18n';

function pageList(current: number, last: number): (number | 'gap')[] {
  const wanted = new Set([1, last, current - 1, current, current + 1]);
  const pages = [...wanted].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - (pages[index - 1] ?? 0) > 1) result.push('gap');
    result.push(page);
  });
  return result;
}

export function Pagination({
  total,
  page,
  size,
  sizes,
  onPage,
  onSize,
  idPrefix,
}: {
  total: number;
  page: number;
  size: number;
  sizes: number[];
  onPage: (page: number) => void;
  onSize: (size: number) => void;
  idPrefix: string;
}) {
  const { t, locale } = useApp();
  const last = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), last);
  const from = total === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(total, current * size);
  const intl = INTL_LOCALE[locale];
  return (
    <div className="pagination">
      <p className="muted" role="status" aria-live="polite">
        {t('page.showing', {
          from: from.toLocaleString(intl),
          to: to.toLocaleString(intl),
          total: total.toLocaleString(intl),
        })}
      </p>
      <label className="pagination-size" htmlFor={`${idPrefix}-size`}>
        <span>{t('page.size')}</span>
        <select
          id={`${idPrefix}-size`}
          className="control num"
          value={size}
          onChange={(event) => onSize(Number(event.target.value))}
        >
          {sizes.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      {last > 1 ? (
        <nav aria-label={t('page.nav')} className="pagination-nav">
          <ul role="list">
            <li>
              <button
                type="button"
                className="page-btn"
                disabled={current === 1}
                onClick={() => onPage(current - 1)}
                aria-label={t('page.prev')}
              >
                <span aria-hidden="true">&lsaquo;</span>
              </button>
            </li>
            {pageList(current, last).map((item, index) =>
              item === 'gap' ? (
                <li key={`gap-${index}`} aria-hidden="true" className="page-gap">
                  &hellip;
                </li>
              ) : (
                <li key={item}>
                  <button
                    type="button"
                    className="page-btn num"
                    aria-current={item === current ? 'page' : undefined}
                    aria-label={
                      item === current ? t('page.current', { n: item }) : t('page.go', { n: item })
                    }
                    onClick={() => onPage(item)}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
            <li>
              <button
                type="button"
                className="page-btn"
                disabled={current === last}
                onClick={() => onPage(current + 1)}
                aria-label={t('page.next')}
              >
                <span aria-hidden="true">&rsaquo;</span>
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
