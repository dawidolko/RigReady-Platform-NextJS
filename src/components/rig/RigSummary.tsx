'use client';

/*
 * The visitor's build in one glance: processor, graphics and memory, with a
 * link to change them. Before a build is set it invites the visitor to set
 * one, because every verdict on the site depends on it.
 */

import Link from 'next/link';
import { Icon, type IconName } from '@/components/common/Icon';
import { useApp } from '@/components/state/AppState';
import { pagePath } from '@/lib/routes';
import { isBuildEmpty } from '@/lib/verdict';

export function RigSummary() {
  const { build, cpuOptions, gpuOptions, t, locale, ready } = useApp();
  const empty = !ready || isBuildEmpty(build);
  const cpu = cpuOptions.find((option) => option.id === build.cpu)?.label;
  const gpu = gpuOptions.find((option) => option.id === build.gpu)?.label;
  const rows: { icon: IconName; label: string; value: string }[] = [
    { icon: 'cpu', label: t('rig.cpu'), value: cpu ?? t('rig.notSet') },
    { icon: 'gpu', label: t('rig.gpu'), value: gpu ?? t('rig.notSet') },
    {
      icon: 'ram',
      label: t('rig.ram'),
      value: build.ramGb ? t('rig.gb', { value: build.ramGb }) : t('rig.notSet'),
    },
  ];

  return (
    <section aria-labelledby="rig-summary-title" className="glass glass-strong p-5">
      <h2 id="rig-summary-title" className="mb-3 text-lg">
        {t('rig.summaryTitle')}
      </h2>
      {empty ? (
        <p className="muted mb-4">{t('rig.emptyHint')}</p>
      ) : (
        <dl className="mb-4 space-y-2">
          {rows.map((row) => (
            <div key={row.icon} className="flex items-center gap-3">
              <Icon name={row.icon} className="text-[var(--accent)]" />
              <dt className="visually-hidden">{row.label}</dt>
              <dd className="m-0 font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link href={pagePath('rig', locale)} className={empty ? 'btn btn-primary' : 'btn btn-ghost'}>
        {t(empty ? 'rig.setCta' : 'rig.editCta')}
      </Link>
    </section>
  );
}
