'use client';

/*
 * The build form: processor, graphics card, memory and free disk space.
 *
 * Changes are saved on this device as they are made. A build can also arrive
 * in the address, as ?cpu=…&gpu=…&ram=… with ZbudujKompa part ids (ram may be
 * a ZbudujKompa memory kit id or a number of gigabytes), so a configurator can
 * link straight to the check. "Copy link" produces the same kind of address.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '@/components/state/AppState';
import { hardwareLabel } from '@/lib/labels';
import { pagePath } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';
import { EMPTY_BUILD, type Build, type HardwareOption } from '@/lib/types';

const RAM_SIZES = [4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128];

function grouped(options: HardwareOption[]) {
  const groups = new Map<string, HardwareOption[]>();
  for (const option of options) {
    groups.set(option.group, [...(groups.get(option.group) ?? []), option]);
  }
  return [...groups.entries()];
}

export function RigForm({ ramKits }: { ramKits: { id: string; capacity: number }[] }) {
  const { build, setBuild, cpuOptions, gpuOptions, t, locale, ready } = useApp();
  const [status, setStatus] = useState('');
  const imported = useRef(false);
  const cpuGroups = useMemo(() => grouped(cpuOptions), [cpuOptions]);
  const gpuGroups = useMemo(() => grouped(gpuOptions), [gpuOptions]);

  useEffect(() => {
    if (!ready || imported.current) return;
    imported.current = true;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('cpu') && !params.has('gpu') && !params.has('ram')) return;
    const timer = window.setTimeout(() => {
      const cpu = params.get('cpu');
      const gpu = params.get('gpu');
      const ram = params.get('ram');
      const storage = Number(params.get('storage'));
      const ramGb = ram ? (ramKits.find((kit) => kit.id === ram)?.capacity ?? Number(ram)) : NaN;
      setBuild({
        cpu: cpu && cpuOptions.some((option) => option.id === cpu) ? cpu : build.cpu,
        gpu: gpu && gpuOptions.some((option) => option.id === gpu) ? gpu : build.gpu,
        ramGb: Number.isFinite(ramGb) && ramGb > 0 ? ramGb : build.ramGb,
        storageGb: Number.isFinite(storage) && storage > 0 ? storage : build.storageGb,
      });
      setStatus(t('rig.imported'));
      window.history.replaceState(null, '', window.location.pathname);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ready, ramKits, cpuOptions, gpuOptions, build, setBuild, t]);

  function update(patch: Partial<Build>) {
    setBuild({ ...build, ...patch });
    setStatus(t('rig.saved'));
  }

  async function copyLink() {
    const params = new URLSearchParams();
    if (build.cpu) params.set('cpu', build.cpu);
    if (build.gpu) params.set('gpu', build.gpu);
    if (build.ramGb) params.set('ram', String(build.ramGb));
    if (build.storageGb) params.set('storage', String(build.storageGb));
    const url = `${SITE_URL}${pagePath('rig', locale)}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t('rig.linkCopied'));
    } catch {
      setStatus(t('rig.linkManual', { url }));
    }
  }

  return (
    <form className="glass space-y-6 p-5 sm:p-6" onSubmit={(event) => event.preventDefault()}>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="rig-cpu" className="field-label">
            {t('rig.cpu')}
          </label>
          <select
            id="rig-cpu"
            className="control w-full"
            value={build.cpu ?? ''}
            onChange={(event) => update({ cpu: event.target.value || null })}
            aria-describedby="rig-scale-note"
          >
            <option value="">{t('rig.choose')}</option>
            {cpuGroups.map(([group, options]) => (
              <optgroup key={group} label={hardwareLabel(group, t)}>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rig-gpu" className="field-label">
            {t('rig.gpu')}
          </label>
          <select
            id="rig-gpu"
            className="control w-full"
            value={build.gpu ?? ''}
            onChange={(event) => update({ gpu: event.target.value || null })}
            aria-describedby="rig-scale-note"
          >
            <option value="">{t('rig.choose')}</option>
            {gpuGroups.map(([group, options]) => (
              <optgroup key={group} label={hardwareLabel(group, t)}>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rig-ram" className="field-label">
            {t('rig.ram')}
          </label>
          <select
            id="rig-ram"
            className="control num w-full"
            value={build.ramGb ?? ''}
            onChange={(event) =>
              update({ ramGb: event.target.value ? Number(event.target.value) : null })
            }
          >
            <option value="">{t('rig.choose')}</option>
            {RAM_SIZES.map((size) => (
              <option key={size} value={size}>
                {t('rig.gb', { value: size })}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rig-storage" className="field-label">
            {t('rig.storage')}
          </label>
          <input
            id="rig-storage"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className="control num w-full"
            value={build.storageGb ?? ''}
            onChange={(event) => {
              const value = Number(event.target.value);
              update({ storageGb: event.target.value && value > 0 ? value : null });
            }}
            aria-describedby="rig-storage-hint"
          />
          <p id="rig-storage-hint" className="muted mt-1 text-sm">
            {t('rig.storageHint')}
          </p>
        </div>
      </div>
      <p id="rig-scale-note" className="muted text-sm prose-measure">
        {t('rig.scaleNote')}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-ghost" onClick={copyLink}>
          {t('rig.copyLink')}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setBuild(EMPTY_BUILD);
            setStatus(t('rig.cleared'));
          }}
        >
          {t('rig.clear')}
        </button>
        <p
          role="status"
          aria-live="polite"
          className="min-w-0 font-medium text-[var(--accent)] break-words"
        >
          {status}
        </p>
      </div>
    </form>
  );
}
