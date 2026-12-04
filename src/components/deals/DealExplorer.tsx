'use client';

/*
 * The deal grid with its filters.
 *
 * Every game is checked against the visitor's build in the browser. The meter
 * shows how the deals split between the verdicts; the filters narrow the grid
 * by verdict, store, price and title, and the result count is announced to
 * screen readers when it changes.
 */

import { useId, useMemo, useState } from 'react';
import { DealCard } from './DealCard';
import { Pagination } from '@/components/common/Pagination';
import { useQueryParam } from '@/lib/url-state';
import { useApp } from '@/components/state/AppState';
import type { MessageKey } from '@/lib/i18n';
import { shownPrice } from '@/lib/price';
import type { GameSummary } from '@/lib/summary';
import { checkGame, type Verdict } from '@/lib/verdict';

const DEFAULT_SIZE = 12;
const PAGE_SIZES = [DEFAULT_SIZE, 24, 48];

type Sort = 'rating' | 'price' | 'discount' | 'score';

const VERDICT_FILTERS: { value: 'all' | Verdict; label: MessageKey }[] = [
  { value: 'all', label: 'filter.allVerdicts' },
  { value: 'great', label: 'verdict.great' },
  { value: 'ok', label: 'verdict.ok' },
  { value: 'no', label: 'verdict.no' },
  { value: 'unknown', label: 'verdict.unknown' },
];

const SORTS: { value: Sort; label: MessageKey }[] = [
  { value: 'rating', label: 'sort.rating' },
  { value: 'price', label: 'sort.price' },
  { value: 'discount', label: 'sort.discount' },
  { value: 'score', label: 'sort.score' },
];

export function DealExplorer({
  games,
  stores,
}: {
  games: GameSummary[];
  stores: { id: string; name: string }[];
}) {
  const { build, scores, region, t } = useApp();
  const [query, setQuery] = useState('');
  const [verdict, setVerdict] = useState<'all' | Verdict>('all');
  const [store, setStore] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<Sort>('rating');
  const [panelOpen, setPanelOpen] = useState(false);
  const [pageParam, setPageParam] = useQueryParam('page', '1');
  const [sizeParam, setSizeParam] = useQueryParam('size', String(DEFAULT_SIZE));
  const panelId = useId();

  const checked = useMemo(
    () => games.map((game) => ({ game, check: checkGame(game, build, scores) })),
    [games, build, scores],
  );

  const counts = useMemo(() => {
    const result: Record<Verdict, number> = { great: 0, ok: 0, no: 0, unknown: 0, nobuild: 0 };
    for (const { check } of checked) result[check.verdict] += 1;
    return result;
  }, [checked]);

  const hasBuild = counts.nobuild === 0;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const limit = Number(maxPrice.replace(',', '.'));
    const list = checked.filter(({ game, check }) => {
      if (needle && !game.title.toLowerCase().includes(needle)) return false;
      if (verdict !== 'all' && check.verdict !== verdict) return false;
      if (store !== 'all' && game.offers[0]?.storeId !== store) return false;
      if (maxPrice && Number.isFinite(limit)) {
        const price = shownPrice(game, region);
        if (!price || price.amount > limit) return false;
      }
      return true;
    });
    const priceOf = (game: GameSummary) =>
      shownPrice(game, region)?.amount ?? Number.POSITIVE_INFINITY;
    return [...list].sort((a, b) => {
      if (sort === 'price') return priceOf(a.game) - priceOf(b.game);
      if (sort === 'discount')
        return (
          (shownPrice(b.game, region)?.discount ?? 0) - (shownPrice(a.game, region)?.discount ?? 0)
        );
      if (sort === 'score') return (b.game.metacritic ?? 0) - (a.game.metacritic ?? 0);
      return b.game.dealRating - a.game.dealRating;
    });
  }, [checked, query, verdict, store, maxPrice, sort, region]);

  const size = PAGE_SIZES.includes(Number(sizeParam)) ? Number(sizeParam) : DEFAULT_SIZE;
  const lastPage = Math.max(1, Math.ceil(visible.length / size));
  const page = Math.min(Math.max(1, Number(pageParam) || 1), lastPage);
  const total = games.length;
  const segments: Verdict[] = ['great', 'ok', 'no', 'unknown'];

  return (
    <div className="explorer">
      <aside className="explorer-side" aria-label={t('filter.sidebar')}>
        <button
          type="button"
          className="btn btn-ghost explorer-toggle"
          aria-expanded={panelOpen}
          aria-controls={panelId}
          onClick={() => setPanelOpen((open) => !open)}
        >
          {t('filter.toggle')}
        </button>
        <div id={panelId} className="explorer-panel" data-open={panelOpen}>
          {hasBuild ? (
            <section aria-labelledby="fit-title" className="glass mb-4 p-5">
              <h2 id="fit-title" className="mb-1 text-lg">
                {t('fit.title')}
              </h2>
              <p className="muted mb-4">
                {t('fit.summary', { great: counts.great, ok: counts.ok, total })}
              </p>
              <div className="meter" aria-hidden="true">
                {segments.map((key) =>
                  counts[key] > 0 ? (
                    <span
                      key={key}
                      className={`verdict-${key}`}
                      style={{ width: `${(counts[key] / total) * 100}%` }}
                    />
                  ) : null,
                )}
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm" role="list">
                {segments.map((key) => (
                  <li key={key} className={`verdict-${key} inline-flex items-center gap-2`}>
                    <span className="status-dot" aria-hidden="true" />
                    {t(`verdict.${key}` as MessageKey)}:{' '}
                    <span className="num font-semibold">{counts[key]}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <form
            className="glass grid gap-4 p-4"
            role="search"
            aria-label={t('filter.label')}
            onSubmit={(event) => event.preventDefault()}
          >
            <div>
              <label htmlFor="filter-query" className="field-label">
                {t('filter.search')}
              </label>
              <input
                id="filter-query"
                type="search"
                className="control w-full"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPageParam('1');
                }}
                autoComplete="off"
              />
            </div>
            <div>
              <label htmlFor="filter-verdict" className="field-label">
                {t('filter.verdict')}
              </label>
              <select
                id="filter-verdict"
                className="control w-full"
                value={verdict}
                onChange={(event) => {
                  setVerdict(event.target.value as 'all' | Verdict);
                  setPageParam('1');
                }}
              >
                {VERDICT_FILTERS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-store" className="field-label">
                {t('filter.store')}
              </label>
              <select
                id="filter-store"
                className="control w-full"
                value={store}
                onChange={(event) => {
                  setStore(event.target.value);
                  setPageParam('1');
                }}
              >
                <option value="all">{t('filter.allStores')}</option>
                {stores.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="filter-price" className="field-label">
                {t('filter.maxPrice', { currency: region })}
              </label>
              <input
                id="filter-price"
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                className="control num w-full"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setPageParam('1');
                }}
              />
            </div>
            <div>
              <label htmlFor="filter-sort" className="field-label">
                {t('filter.sort')}
              </label>
              <select
                id="filter-sort"
                className="control w-full"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value as Sort);
                  setPageParam('1');
                }}
              >
                {SORTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        {visible.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" role="list">
            {visible.slice((page - 1) * size, page * size).map(({ game, check }) => (
              <li key={game.gameId} className="flex">
                <div className="flex w-full">
                  <DealCard game={game} check={check} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="glass p-6">{t('filter.empty')}</p>
        )}
        <Pagination
          idPrefix="deals"
          total={visible.length}
          page={page}
          size={size}
          sizes={PAGE_SIZES}
          onPage={(next) => {
            setPageParam(String(next));
            document.getElementById('deals')?.scrollIntoView({ block: 'start' });
          }}
          onSize={(next) => {
            setSizeParam(String(next));
            setPageParam('1');
          }}
        />
      </div>
    </div>
  );
}
