/*
 * The three settings that apply everywhere (price currency, language and
 * theme) as one toolbar of equal cells: one height, one border, one hover.
 */

import { LanguageSwitch } from './LanguageSwitch';
import { RegionSelect } from './RegionSelect';
import { ThemeToggle } from './ThemeToggle';

export function Toolbar({ label }: { label: string }) {
  return (
    <div className="toolbar" role="group" aria-label={label}>
      <RegionSelect />
      <LanguageSwitch />
      <ThemeToggle />
    </div>
  );
}
