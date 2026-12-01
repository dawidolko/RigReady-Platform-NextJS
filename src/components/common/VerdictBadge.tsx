'use client';

/*
 * The verdict chip: a shape and a word, coloured by the verdict. The shape
 * differs per verdict, so the meaning never rests on colour alone.
 */

import { Icon, type IconName } from './Icon';
import { useApp } from '@/components/state/AppState';
import type { MessageKey } from '@/lib/i18n';
import type { Verdict } from '@/lib/verdict';

const ICONS: Record<Verdict, IconName> = {
  great: 'check',
  ok: 'half',
  no: 'cross',
  unknown: 'question',
  nobuild: 'question',
};

export const VERDICT_LABEL: Record<Verdict, MessageKey> = {
  great: 'verdict.great',
  ok: 'verdict.ok',
  no: 'verdict.no',
  unknown: 'verdict.unknown',
  nobuild: 'verdict.nobuild',
};

export function VerdictBadge({
  verdict,
  partial = false,
}: {
  verdict: Verdict;
  partial?: boolean;
}) {
  const { t } = useApp();
  return (
    <span className={`verdict-chip verdict-${verdict}`}>
      <Icon name={ICONS[verdict]} size={16} />
      {t(VERDICT_LABEL[verdict])}
      {partial && verdict !== 'nobuild' && verdict !== 'unknown' ? (
        <span className="font-normal">{t('verdict.partialMark')}</span>
      ) : null}
    </span>
  );
}
