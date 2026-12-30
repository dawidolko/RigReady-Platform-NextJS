/*
 * Language names for enumerated values that arrive from the data in English:
 * Steam review summaries, the generic hardware classes RigReady reads from
 * vague requirement text, and the hardware group names in the build form.
 * Product names (GeForce RTX 30, Ryzen 5000) are proper names and stay as
 * they are; anything not listed here is shown unchanged.
 */

import type { MessageKey, Translate } from './i18n.ts';

const RATING: Record<string, MessageKey> = {
  'Overwhelmingly Positive': 'rating.overwhelminglyPositive',
  'Very Positive': 'rating.veryPositive',
  Positive: 'rating.positive',
  'Mostly Positive': 'rating.mostlyPositive',
  Mixed: 'rating.mixed',
  'Mostly Negative': 'rating.mostlyNegative',
  Negative: 'rating.negative',
  'Very Negative': 'rating.veryNegative',
  'Overwhelmingly Negative': 'rating.overwhelminglyNegative',
};

const HARDWARE: Record<string, MessageKey> = {
  'Integrated graphics': 'hw.integrated',
  'Any DirectX 9-12 or OpenGL card': 'hw.anyDirectX',
  'Up to 1 GB of video memory': 'hw.vramLow',
  '2 GB of video memory': 'hw.vram2',
  '4 GB of video memory': 'hw.vram4',
  'Any Core i7': 'hw.anyI7',
  'Any Core i5': 'hw.anyI5',
  'Any Core i3': 'hw.anyI3',
  'Any Ryzen': 'hw.anyRyzen',
  'Quad core': 'hw.quadCore',
  'Dual core': 'hw.dualCore',
  'Any processor of the last fifteen years': 'hw.anyCpu',
  'Radeon HD 4800 series': 'hw.hd4800',
  'Radeon HD 6000 series': 'hw.hd6000',
  'Core i5 / i3 U series (laptop)': 'hw.laptopIntelU',
  'Ryzen 2000 / 3000 U series (laptop)': 'hw.laptopRyzenU',
  'GeForce GTX 900 and older': 'hw.gtx900',
  'Radeon R9 / HD and older': 'hw.radeonOld',
  'Intel Core 12th-14th gen / Ultra': 'hw.intelNew',
  'Intel Core 8th-11th gen': 'hw.intelMid',
  'Intel Core 2nd-7th gen and older': 'hw.intelOld',
};

export function ratingLabel(text: string, t: Translate): string {
  const key = RATING[text];
  return key ? t(key) : text;
}

export function hardwareLabel(label: string, t: Translate): string {
  const key = HARDWARE[label];
  return key ? t(key) : label;
}
