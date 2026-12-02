'use client';

/*
 * The requirement check on a game page.
 *
 * A table lists the minimum and recommended specs as Steam states them, how
 * RigReady read each line, and how the visitor's build compares part by part.
 * Below it the upgrade path names the cheapest ZbudujKompa part that lifts the
 * build to the next verdict, with its Polish price band and the date it was
 * checked.
 */

import Link from 'next/link';
import { VerdictBadge } from '@/components/common/VerdictBadge';
import { useApp } from '@/components/state/AppState';
import { INTL_LOCALE, type MessageKey } from '@/lib/i18n';
import { hardwareLabel } from '@/lib/labels';
import { formatDate, formatMoney } from '@/lib/price';
import { pagePath } from '@/lib/routes';
import { BUILT_AT, PRICE_STALE_DAYS, ZBUDUJKOMPA_URL } from '@/lib/site';
import type { CataloguePart, Game, RequirementPart, Spec } from '@/lib/types';
import { planUpgrade } from '@/lib/upgrade';
import { checkGame, type PartKey, type PartStatus } from '@/lib/verdict';

const PART_LABEL: Record<PartKey, MessageKey> = {
  cpu: 'rig.cpu',
  gpu: 'rig.gpu',
  ram: 'rig.ram',
  storage: 'rig.storageShort',
};

const STATUS_LABEL: Record<PartStatus, MessageKey> = {
  rec: 'status.rec',
  min: 'status.min',
  below: 'status.below',
  unknown: 'status.unknown',
};

const STATUS_CLASS: Record<PartStatus, string> = {
  rec: 'verdict-great',
  min: 'verdict-ok',
  below: 'verdict-no',
  unknown: 'verdict-unknown',
};

function SourceText({ text, className }: { text: string; className?: string }) {
  return (
    <span lang="en" translate="no" className={className}>
      {text}
    </span>
  );
}

function PartText({ part }: { part: RequirementPart | null }) {
  const { t } = useApp();
  if (!part) return <span className="faint">{t('req.notListed')}</span>;
  return (
    <>
      <SourceText text={part.text} />
      <span className="faint mt-1 block text-sm">
        {part.score === null
          ? t('req.notRead')
          : t(part.generic ? 'req.readGeneric' : 'req.readAs', {
              parts: part.matched.map((label) => hardwareLabel(label, t)).join(', '),
            })}
      </span>
    </>
  );
}

function Cell({ spec, part }: { spec: Spec | null; part: PartKey }) {
  const { t, locale } = useApp();
  const gb = (value: number) =>
    t('rig.gb', {
      value: new Intl.NumberFormat(INTL_LOCALE[locale], { maximumFractionDigits: 2 }).format(value),
    });
  if (!spec) return <span className="faint">{t('req.notListed')}</span>;
  if (part === 'cpu') return <PartText part={spec.cpu} />;
  if (part === 'gpu') return <PartText part={spec.gpu} />;
  if (part === 'ram') {
    return spec.ramGb ? (
      <span className="num">{gb(spec.ramGb)}</span>
    ) : spec.memoryText ? (
      <SourceText text={spec.memoryText} className="faint" />
    ) : (
      <span className="faint">{t('req.notListed')}</span>
    );
  }
  return spec.storageGb ? (
    <span>
      <span className="num">{gb(spec.storageGb)}</span>
      {spec.ssd ? <span className="muted"> {t('req.ssd')}</span> : null}
    </span>
  ) : spec.storageText ? (
    <SourceText text={spec.storageText} className="faint" />
  ) : (
    <span className="faint">{t('req.notListed')}</span>
  );
}

export function GameCheck({ game, parts }: { game: Game; parts: CataloguePart[] }) {
  const { build, scores, cpuOptions, gpuOptions, t, locale, ready } = useApp();
  const intl = INTL_LOCALE[locale];
  const result = checkGame(game, build, scores);
  const plan = ready
    ? planUpgrade(game, result, build.cpu, parts, BUILT_AT, PRICE_STALE_DAYS)
    : null;

  const have = (part: PartKey): string => {
    if (part === 'cpu')
      return cpuOptions.find((option) => option.id === build.cpu)?.label ?? t('rig.notSet');
    if (part === 'gpu')
      return gpuOptions.find((option) => option.id === build.gpu)?.label ?? t('rig.notSet');
    if (part === 'ram') return build.ramGb ? t('rig.gb', { value: build.ramGb }) : t('rig.notSet');
    return build.storageGb ? t('rig.gb', { value: build.storageGb }) : t('rig.notSet');
  };

  if (!game.minimum && !game.recommended) {
    return <p className="glass p-5">{t('req.none')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <VerdictBadge verdict={ready ? result.verdict : 'nobuild'} partial={result.partial} />
        <p className="muted">
          {t(`verdictLong.${ready ? result.verdict : 'nobuild'}` as MessageKey)}
        </p>
      </div>
      {ready && result.partial && result.verdict !== 'nobuild' ? (
        <p className="muted text-sm prose-measure">{t('verdict.partialNote')}</p>
      ) : null}

      {locale === 'pl' ? (
        <p className="faint flex items-start gap-2 text-sm">
          <span className="lang-badge" lang="en">
            {t('game.enBadge')}
          </span>
          <span>{t('game.reqEnglish')}</span>
        </p>
      ) : null}

      <div
        className="glass table-wrap"
        role="region"
        aria-label={t('req.caption', { title: game.title })}
        tabIndex={0}
      >
        <table className="data-table">
          <caption className="visually-hidden">{t('req.caption', { title: game.title })}</caption>
          <thead>
            <tr>
              <th scope="col">{t('req.part')}</th>
              <th scope="col">{t('req.minimum')}</th>
              <th scope="col">{t('req.recommended')}</th>
              <th scope="col">{t('req.yours')}</th>
            </tr>
          </thead>
          <tbody>
            {result.parts.map((check) => (
              <tr key={check.part}>
                <th scope="row">{t(PART_LABEL[check.part])}</th>
                <td>
                  <Cell spec={game.minimum} part={check.part} />
                </td>
                <td>
                  <Cell spec={game.recommended} part={check.part} />
                </td>
                <td>
                  <span className="block">{ready ? have(check.part) : t('rig.notSet')}</span>
                  {ready && check.have !== null ? (
                    <span
                      className={`${STATUS_CLASS[check.status]} mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[var(--v)]`}
                    >
                      <span className="status-dot" aria-hidden="true" />
                      {t(STATUS_LABEL[check.status])}
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
            {game.minimum?.os || game.recommended?.os ? (
              <tr>
                <th scope="row">{t('req.os')}</th>
                <td>
                  {game.minimum?.os ? (
                    <SourceText text={game.minimum.os} />
                  ) : (
                    <span className="faint">{t('req.notListed')}</span>
                  )}
                </td>
                <td>
                  {game.recommended?.os ? (
                    <SourceText text={game.recommended.os} />
                  ) : (
                    <span className="faint">{t('req.notListed')}</span>
                  )}
                </td>
                <td className="faint">{t('req.osYours')}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="upgrade-title" className="glass p-5">
        <h3 id="upgrade-title" className="mb-2">
          {t('upgrade.title')}
        </h3>
        {!ready || result.verdict === 'nobuild' ? (
          <p className="muted">
            {t('upgrade.needBuild')} <Link href={pagePath('rig', locale)}>{t('rig.setCta')}</Link>
          </p>
        ) : result.verdict === 'great' ? (
          <p>{t('upgrade.none')}</p>
        ) : !plan || (plan.picks.length === 0 && plan.missing.length === 0) ? (
          <p className="muted">{t('upgrade.unknown')}</p>
        ) : (
          <div className="space-y-3">
            <p>{t(plan.target === 'minimum' ? 'upgrade.toMinimum' : 'upgrade.toRecommended')}</p>
            <ul className="space-y-3" role="list">
              {plan.picks.map((pick) => (
                <li key={pick.part} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="muted">{t(PART_LABEL[pick.part])}:</span>
                  <strong>{pick.item.name}</strong>
                  {pick.price ? (
                    <span className="num">
                      {formatMoney(intl, 'PLN', pick.price.min)} -{' '}
                      {formatMoney(intl, 'PLN', pick.price.max)}
                    </span>
                  ) : (
                    <span className="faint">{t('upgrade.noPrice')}</span>
                  )}
                  {pick.price?.checkedAt ? (
                    <span className="faint text-sm">
                      {t('upgrade.checked', { date: formatDate(intl, pick.price.checkedAt) })}
                    </span>
                  ) : null}
                  {pick.socketUnknown ? (
                    <span className="faint block w-full text-sm">{t('upgrade.socket')}</span>
                  ) : null}
                </li>
              ))}
              {plan.missing.map((part) => (
                <li key={part} className="muted">
                  {t('upgrade.missing', { part: t(PART_LABEL[part]) })}
                </li>
              ))}
            </ul>
            {plan.picks.length > 1 ? <p className="muted text-sm">{t('upgrade.several')}</p> : null}
            <p className="faint text-sm">
              {t('upgrade.source')}{' '}
              <a href={ZBUDUJKOMPA_URL} rel="noopener noreferrer">
                ZbudujKompa
              </a>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
