/*
 * How the lowest store price of a game moved: the lowest and the highest price
 * seen, a stepped line with a zero baseline, and the same periods in a table.
 * A price that never moved is said in one sentence instead of a flat chart.
 */

import { INTL_LOCALE, translator } from '@/lib/i18n';
import { chartLine, type PriceHistory as History } from '@/lib/history';
import { formatDate, formatMoney } from '@/lib/price';
import type { Locale } from '@/lib/routes';

export function PriceHistory({
  locale,
  title,
  history,
}: {
  locale: Locale;
  title: string;
  history: History;
}) {
  const t = translator(locale);
  const intl = INTL_LOCALE[locale];
  const money = (amount: number) => formatMoney(intl, 'USD', amount);
  const day = (iso: string) => formatDate(intl, iso);
  const shortDate = new Intl.DateTimeFormat(intl, { dateStyle: 'medium' });
  const shortDay = (iso: string) => shortDate.format(new Date(iso));

  if (history.changes === 0) {
    return (
      <p>
        {history.checks < 2
          ? t('history.first', { date: day(history.since) })
          : t('history.flat', {
              price: money(history.now),
              date: day(history.since),
              checks: history.checks,
            })}
      </p>
    );
  }

  const { segments, ticks, top } = chartLine(history);
  const facts = [
    { label: t('history.low'), value: money(history.low) },
    { label: t('history.high'), value: money(history.high) },
    { label: t('history.now'), value: money(history.now) },
    { label: t('history.changes'), value: String(history.changes) },
  ];
  return (
    <div className="glass price-history">
      <dl className="price-history-facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd className="num">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div
        className="price-chart"
        role="img"
        aria-label={t('history.chart', {
          title,
          from: day(history.since),
          to: day(history.until),
          low: money(history.low),
          high: money(history.high),
        })}
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className="price-tick num"
            style={{ bottom: `${(tick / top) * 100}%` }}
            aria-hidden="true"
          >
            <span>{money(tick)}</span>
          </span>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {segments.map((segment) => (
            <path key={segment} d={segment} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
      <p className="price-chart-dates num faint" aria-hidden="true">
        <span>{shortDay(history.since)}</span>
        <span>{shortDay(history.until)}</span>
      </p>
      <p className="faint text-sm">
        {t('history.note', { checks: history.checks })}
        {history.gaps ? ` ${t('history.gaps')}` : null}
      </p>
      <details className="price-periods">
        <summary>{t('history.table')}</summary>
        <div className="table-wrap">
          <table className="data-table">
            <caption className="visually-hidden">{t('history.caption', { title })}</caption>
            <thead>
              <tr>
                <th scope="col">{t('history.from')}</th>
                <th scope="col">{t('history.to')}</th>
                <th scope="col">{t('history.price')}</th>
              </tr>
            </thead>
            <tbody>
              {[...history.periods].reverse().map((period) => (
                <tr key={period.from}>
                  <td className="num">{shortDay(period.from)}</td>
                  <td className="num">{shortDay(period.to)}</td>
                  <td className="num font-semibold">{money(period.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
