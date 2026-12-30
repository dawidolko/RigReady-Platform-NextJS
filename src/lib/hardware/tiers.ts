/*
 * Approximate hardware tiers for parts older than ZbudujKompa's catalogue.
 *
 * Steam requirements name parts from twenty years of PC history, while the
 * ZbudujKompa catalogue holds current parts only. To compare the two, every
 * older part here sits on the same relative 0-100 scale as ZbudujKompa's
 * scores (GPU: performanceScore, where the RTX 5090 is 100; CPU: gamingScore,
 * where the Ryzen 9 9950X3D is 98). Parts that ZbudujKompa sells take their
 * score from its catalogue through `zk`.
 *
 * These are editorial groupings by generation and class, not benchmark
 * results: two parts with close numbers are roughly interchangeable for a
 * requirement check, and nothing finer should be read into them. The site
 * says so wherever a verdict is shown.
 *
 * `generic` entries match vague requirement text ("dual core", "integrated
 * graphics") and are used only when no specific model is named.
 */

export type TierKind = 'cpu' | 'gpu';

export type TierEntry = {
  id: string;
  label: string;
  group: string;
  pattern: RegExp;
  score?: number;
  zk?: string;
  generic?: boolean;
  selectable?: boolean;
};

const NOT_VARIANT = '(?!\\s?(?:ti|super|xt|xtx|gre|x3d|x|g|k|m)\\b)';

function nv(model: string, suffix = ''): string {
  const tail = suffix ? `\\s?${suffix}\\b` : `\\b${NOT_VARIANT}`;
  return `\\b(?:(?:gtx|rtx|gts|gt)\\s?)?${model}${tail}`;
}

function rx(model: string, suffix = ''): string {
  const tail = suffix ? `\\s?${suffix}\\b` : `\\b${NOT_VARIANT}`;
  return `\\brx\\s?${model}${tail}`;
}

function hd(model: string, suffix = ''): string {
  const tail = suffix ? `\\s?${suffix}\\b` : '\\b';
  return `(?:\\bhd\\s?|\\bradeon\\s|\\bamd\\s|\\bati\\s)${model}${tail}`;
}

function intel(family: string, model: string): string {
  return `\\bi${family}\\s?${model}[a-z]{0,2}\\b`;
}

function ryzen(model: string, suffix = ''): string {
  const tail = suffix ? `\\s?${suffix}\\b` : `\\b${NOT_VARIANT}`;
  return `\\bryzen\\s?[3579]?\\s?${model}${tail}`;
}

type Row = [id: string, label: string, scoreOrZk: number | string, pattern: string, group: string];

function rows(list: Row[], extra: Partial<TierEntry> = {}): TierEntry[] {
  return list.map(([id, label, scoreOrZk, pattern, group]) => ({
    id,
    label,
    group,
    pattern: new RegExp(pattern, 'i'),
    ...(typeof scoreOrZk === 'number' ? { score: scoreOrZk } : { zk: scoreOrZk }),
    selectable: true,
    ...extra,
  }));
}

const RTX50 = 'GeForce RTX 50';
const RTX40 = 'GeForce RTX 40';
const RTX30 = 'GeForce RTX 30';
const RTX20 = 'GeForce RTX 20 / GTX 16';
const GTX10 = 'GeForce GTX 10';
const GTX900 = 'GeForce GTX 900 and older';
const RX9000 = 'Radeon RX 9000';
const RX7000 = 'Radeon RX 7000';
const RX6000 = 'Radeon RX 6000';
const RX5000 = 'Radeon RX 5000 / Vega / 500';
const RADEON_OLD = 'Radeon R9 / HD and older';
const ARC = 'Intel Arc';
const IGPU = 'Integrated graphics';

export const gpuTiers: TierEntry[] = [
  ...rows([
    ['rtx-5090', 'GeForce RTX 5090', 'rtx-5090', nv('5090'), RTX50],
    ['rtx-5080', 'GeForce RTX 5080', 'rtx-5080', nv('5080'), RTX50],
    ['rtx-5070-ti', 'GeForce RTX 5070 Ti', 'rtx-5070-ti', nv('5070', 'ti'), RTX50],
    ['rtx-5070', 'GeForce RTX 5070', 'rtx-5070', nv('5070'), RTX50],
    ['rtx-5060-ti', 'GeForce RTX 5060 Ti', 'rtx-5060-ti', nv('5060', 'ti'), RTX50],
    ['rtx-5060', 'GeForce RTX 5060', 'rtx-5060', nv('5060'), RTX50],
    ['rtx-5050', 'GeForce RTX 5050', 'rtx-5050', nv('5050'), RTX50],
    ['rtx-4090', 'GeForce RTX 4090', 80, nv('4090'), RTX40],
    ['rtx-4080-super', 'GeForce RTX 4080 Super', 66, nv('4080', 'super'), RTX40],
    ['rtx-4080', 'GeForce RTX 4080', 64, nv('4080'), RTX40],
    ['rtx-4070-ti-super', 'GeForce RTX 4070 Ti Super', 58, nv('4070', 'ti\\s?super'), RTX40],
    ['rtx-4070-ti', 'GeForce RTX 4070 Ti', 53, nv('4070', 'ti'), RTX40],
    ['rtx-4070-super', 'GeForce RTX 4070 Super', 50, nv('4070', 'super'), RTX40],
    ['rtx-4070', 'GeForce RTX 4070', 44, nv('4070'), RTX40],
    ['rtx-4060-ti', 'GeForce RTX 4060 Ti', 33, nv('4060', 'ti'), RTX40],
    ['rtx-4060', 'GeForce RTX 4060', 29, nv('4060'), RTX40],
    ['rtx-3090-ti', 'GeForce RTX 3090 Ti', 55, nv('3090', 'ti'), RTX30],
    ['rtx-3090', 'GeForce RTX 3090', 51, nv('3090'), RTX30],
    ['rtx-3080-ti', 'GeForce RTX 3080 Ti', 50, nv('3080', 'ti'), RTX30],
    ['rtx-3080', 'GeForce RTX 3080', 45, nv('3080'), RTX30],
    ['rtx-3070-ti', 'GeForce RTX 3070 Ti', 38, nv('3070', 'ti'), RTX30],
    ['rtx-3070', 'GeForce RTX 3070', 35, nv('3070'), RTX30],
    ['rtx-3060-ti', 'GeForce RTX 3060 Ti', 31, nv('3060', 'ti'), RTX30],
    ['rtx-3060', 'GeForce RTX 3060', 24, nv('3060'), RTX30],
    ['rtx-3050', 'GeForce RTX 3050', 17, nv('3050'), RTX30],
    ['rtx-2080-ti', 'GeForce RTX 2080 Ti', 37, nv('2080', 'ti'), RTX20],
    ['rtx-2080-super', 'GeForce RTX 2080 Super', 32, nv('2080', 'super'), RTX20],
    ['rtx-2080', 'GeForce RTX 2080', 30, nv('2080'), RTX20],
    ['rtx-2070-super', 'GeForce RTX 2070 Super', 28, nv('2070', 'super'), RTX20],
    ['rtx-2070', 'GeForce RTX 2070', 25, nv('2070'), RTX20],
    ['rtx-2060-super', 'GeForce RTX 2060 Super', 24, nv('2060', 'super'), RTX20],
    ['rtx-2060', 'GeForce RTX 2060', 21, nv('2060'), RTX20],
    ['gtx-1660-ti', 'GeForce GTX 1660 Ti', 18, nv('1660', 'ti'), RTX20],
    ['gtx-1660-super', 'GeForce GTX 1660 Super', 18, nv('1660', 'super'), RTX20],
    ['gtx-1660', 'GeForce GTX 1660', 16, nv('1660'), RTX20],
    ['gtx-1650-super', 'GeForce GTX 1650 Super', 14, nv('1650', 'super'), RTX20],
    ['gtx-1650', 'GeForce GTX 1650', 11, nv('1650'), RTX20],
    ['gtx-1080-ti', 'GeForce GTX 1080 Ti', 28, nv('1080', 'ti'), GTX10],
    ['gtx-1080', 'GeForce GTX 1080', 22, nv('1080'), GTX10],
    ['gtx-1070-ti', 'GeForce GTX 1070 Ti', 20, nv('1070', 'ti'), GTX10],
    ['gtx-1070', 'GeForce GTX 1070', 18, nv('1070'), GTX10],
    ['gtx-1060', 'GeForce GTX 1060', 14, nv('1060'), GTX10],
    ['gtx-1050-ti', 'GeForce GTX 1050 Ti', 9, nv('1050', 'ti'), GTX10],
    ['gtx-1050', 'GeForce GTX 1050', 7, nv('1050'), GTX10],
    ['gt-1030', 'GeForce GT 1030', 4, nv('1030'), GTX10],
    ['gtx-980-ti', 'GeForce GTX 980 Ti', 17, nv('980', 'ti'), GTX900],
    ['gtx-980', 'GeForce GTX 980', 13, nv('980'), GTX900],
    ['gtx-970', 'GeForce GTX 970', 12, nv('970'), GTX900],
    ['gtx-960', 'GeForce GTX 960', 8, nv('960'), GTX900],
    ['gtx-950', 'GeForce GTX 950', 6, nv('950'), GTX900],
    ['gtx-780-ti', 'GeForce GTX 780 Ti', 10, nv('780', 'ti'), GTX900],
    ['gtx-780', 'GeForce GTX 780', 9, `\\b(?:gtx|gx)\\s?780\\b${NOT_VARIANT}`, GTX900],
    ['gtx-770', 'GeForce GTX 770', 7, nv('770'), GTX900],
    ['gtx-760', 'GeForce GTX 760', 6, nv('760'), GTX900],
    ['gtx-750-ti', 'GeForce GTX 750 Ti', 5, nv('750', 'ti'), GTX900],
    ['gtx-750', 'GeForce GTX 750', 4, nv('750'), GTX900],
    ['gtx-680', 'GeForce GTX 680', 7, nv('680'), GTX900],
    ['gtx-670', 'GeForce GTX 670', 6, nv('670'), GTX900],
    ['gtx-660-ti', 'GeForce GTX 660 Ti', 5, nv('660', 'ti'), GTX900],
    ['gtx-660', 'GeForce GTX 660', 5, nv('660'), GTX900],
    ['gtx-650-ti', 'GeForce GTX 650 Ti', 3, nv('650', 'ti'), GTX900],
    ['gtx-650', 'GeForce GTX 650', 2, nv('650'), GTX900],
    ['gt-730', 'GeForce GT 730', 1, nv('730'), GTX900],
    ['rx-9070-xt', 'Radeon RX 9070 XT', 'rx-9070-xt', rx('9070', 'xt'), RX9000],
    ['rx-9070', 'Radeon RX 9070', 'rx-9070', rx('9070'), RX9000],
    ['rx-9060-xt', 'Radeon RX 9060 XT', 'rx-9060-xt', rx('9060', 'xt'), RX9000],
    ['rx-7900-xtx', 'Radeon RX 7900 XTX', 72, rx('7900', 'xtx'), RX7000],
    ['rx-7900-xt', 'Radeon RX 7900 XT', 63, rx('7900', 'xt'), RX7000],
    ['rx-7900-gre', 'Radeon RX 7900 GRE', 54, rx('7900', 'gre'), RX7000],
    ['rx-7800-xt', 'Radeon RX 7800 XT', 50, rx('7800', 'xt'), RX7000],
    ['rx-7700-xt', 'Radeon RX 7700 XT', 43, rx('7700', 'xt'), RX7000],
    ['rx-7600-xt', 'Radeon RX 7600 XT', 29, rx('7600', 'xt'), RX7000],
    ['rx-7600', 'Radeon RX 7600', 'rx-7600', rx('7600'), RX7000],
    ['rx-6950-xt', 'Radeon RX 6950 XT', 55, rx('6950', 'xt'), RX6000],
    ['rx-6900-xt', 'Radeon RX 6900 XT', 52, rx('6900', 'xt'), RX6000],
    ['rx-6800-xt', 'Radeon RX 6800 XT', 50, rx('6800', 'xt'), RX6000],
    ['rx-6800', 'Radeon RX 6800', 44, rx('6800'), RX6000],
    ['rx-6750-xt', 'Radeon RX 6750 XT', 37, rx('6750', 'xt'), RX6000],
    ['rx-6700-xt', 'Radeon RX 6700 XT', 35, rx('6700', 'xt'), RX6000],
    ['rx-6700', 'Radeon RX 6700', 31, rx('6700'), RX6000],
    ['rx-6650-xt', 'Radeon RX 6650 XT', 28, rx('6650', 'xt'), RX6000],
    ['rx-6600-xt', 'Radeon RX 6600 XT', 27, rx('6600', 'xt'), RX6000],
    ['rx-6600', 'Radeon RX 6600', 24, rx('6600'), RX6000],
    ['rx-6500-xt', 'Radeon RX 6500 XT', 11, rx('6500', 'xt'), RX6000],
    ['rx-6400', 'Radeon RX 6400', 8, rx('6400'), RX6000],
    ['rx-5700-xt', 'Radeon RX 5700 XT', 25, rx('5700', 'xt'), RX5000],
    ['rx-5700', 'Radeon RX 5700', 22, rx('5700'), RX5000],
    ['rx-5600-xt', 'Radeon RX 5600 XT', 20, rx('5600', 'xt'), RX5000],
    ['rx-5500-xt', 'Radeon RX 5500 XT', 14, rx('5500', 'xt'), RX5000],
    ['radeon-vii', 'Radeon VII', 24, '\\bradeon\\s?vii\\b', RX5000],
    ['rx-vega-64', 'Radeon RX Vega 64', 20, '\\b(?:rx\\s?)?vega\\s?64\\b', RX5000],
    ['rx-vega-56', 'Radeon RX Vega 56', 18, '\\b(?:rx\\s?)?vega\\s?56\\b', RX5000],
    ['rx-590', 'Radeon RX 590', 14, rx('590'), RX5000],
    ['rx-580', 'Radeon RX 580', 13, rx('580'), RX5000],
    ['rx-570', 'Radeon RX 570', 11, rx('570'), RX5000],
    ['rx-480', 'Radeon RX 480', 12, rx('480'), RX5000],
    ['rx-470', 'Radeon RX 470', 10, rx('470'), RX5000],
    ['rx-560', 'Radeon RX 560', 6, `\\brx\\s?560x?\\b`, RX5000],
    ['rx-460', 'Radeon RX 460', 5, rx('460'), RX5000],
    ['rx-550', 'Radeon RX 550', 4, rx('550'), RX5000],
    ['r9-fury-x', 'Radeon R9 Fury X', 15, '\\bfury\\s?x\\b', RADEON_OLD],
    ['r9-fury', 'Radeon R9 Fury', 14, '\\br9\\s?fury\\b(?!\\s?x\\b)', RADEON_OLD],
    ['r9-390x', 'Radeon R9 390X', 12, '\\br9\\s?390x\\b', RADEON_OLD],
    ['r9-390', 'Radeon R9 390', 11, '\\br9\\s?390\\b', RADEON_OLD],
    ['r9-290x', 'Radeon R9 290X', 10, '\\br9\\s?290x\\b', RADEON_OLD],
    ['r9-290', 'Radeon R9 290', 9, '\\br9\\s?290\\b', RADEON_OLD],
    ['r9-380', 'Radeon R9 380', 8, '\\b(?:r9|radeon)\\s?380x?\\b', RADEON_OLD],
    ['r9-280x', 'Radeon R9 280X', 7, '\\br9\\s?280x\\b', RADEON_OLD],
    ['r9-280', 'Radeon R9 280', 6, '\\br9\\s?280\\b', RADEON_OLD],
    ['r9-270', 'Radeon R9 270', 5, '\\br9\\s?270x?\\b', RADEON_OLD],
    ['r7-370', 'Radeon R7 370', 4, '\\br7\\s?370\\b', RADEON_OLD],
    ['r7-260x', 'Radeon R7 260X', 3, '\\br7\\s?260x?\\b', RADEON_OLD],
    ['hd-7970', 'Radeon HD 7970', 7, hd('7970'), RADEON_OLD],
    ['hd-7950', 'Radeon HD 7950', 6, hd('7950'), RADEON_OLD],
    ['hd-7870', 'Radeon HD 7870', 5, hd('7870'), RADEON_OLD],
    ['hd-7850', 'Radeon HD 7850', 4, hd('7850'), RADEON_OLD],
    ['hd-7770', 'Radeon HD 7770', 3, hd('7770'), RADEON_OLD],
    ['hd-7750', 'Radeon HD 7750', 2.5, hd('7750'), RADEON_OLD],
    ['hd-6970', 'Radeon HD 6970', 3, hd('69[57]0'), RADEON_OLD],
    ['hd-5870', 'Radeon HD 5870', 2.5, hd('58[57]0'), RADEON_OLD],
    ['hd-5770', 'Radeon HD 5770', 2, hd('57[57]0'), RADEON_OLD],
    ['hd-4870', 'Radeon HD 4800 series', 1.5, hd('48\\d0'), RADEON_OLD],
    ['arc-b580', 'Intel Arc B580', 'arc-b580', '\\barc\\s?b580\\b', ARC],
    ['arc-b570', 'Intel Arc B570', 28, '\\barc\\s?b570\\b', ARC],
    ['arc-a770', 'Intel Arc A770', 29, '\\barc\\s?a770\\b', ARC],
    ['arc-a750', 'Intel Arc A750', 26, '\\barc\\s?a750\\b', ARC],
    ['arc-a580', 'Intel Arc A580', 23, '\\barc\\s?a580\\b', ARC],
    ['arc-a380', 'Intel Arc A380', 9, '\\barc\\s?a380\\b', ARC],
    [
      'igpu-780m',
      'Radeon 780M / 760M (Ryzen 7000/8000 APU)',
      8,
      '\\b(?:radeon\\s?)?7[68]0m\\b',
      IGPU,
    ],
    [
      'igpu-vega',
      'Radeon Vega 8 / 11 (Ryzen APU)',
      3,
      '\\bvega\\s?(?:8|11|integrated|mobile)\\b|\\bradeon vega integrated',
      IGPU,
    ],
    ['igpu-iris-xe', 'Intel Iris Xe', 3, '\\biris\\s?xe\\b', IGPU],
    [
      'igpu-uhd',
      'Intel UHD Graphics 600 / 700',
      1.5,
      '\\buhd(?:\\s?graphics)?\\s?[67]\\d0\\b',
      IGPU,
    ],
    [
      'igpu-hd-500',
      'Intel HD Graphics 500 / 5000 series',
      1.2,
      '(?<!radeon )\\b(?:hd|intel)(?:\\s?graphics)?\\s?(?:5[0-9]0|5[0-9]00|6[0-9]0)\\b',
      IGPU,
    ],
    [
      'igpu-hd-4000',
      'Intel HD Graphics 4000 / 4400 / 4600',
      1,
      '(?<!radeon )\\b(?:(?:intel|hd|graphics)\\s?)+4[046]00\\b',
      IGPU,
    ],
  ]),
  ...rows(
    [
      ['gtx-1050m', 'GeForce GTX 1050 (laptop)', 6, nv('1050', 'm'), GTX10],
      ['gtx-560-ti', 'GeForce GTX 560 Ti', 3, nv('560', 'ti'), GTX900],
      ['gtx-580', 'GeForce GTX 560 / 570 / 580', 3, nv('5[678]0'), GTX900],
      ['gtx-550-ti', 'GeForce GTX 550 Ti', 2, nv('550', '(?:ti)?'), GTX900],
      ['gtx-480', 'GeForce GTX 460 / 470 / 480', 2.5, nv('4[678]0'), GTX900],
      [
        'gts-450',
        'GeForce GTS 450 / GT 640',
        1.5,
        '\\bgts\\s?450\\b|\\bgt\\s?6[34]0m?\\b|\\bgt\\s?440\\b',
        GTX900,
      ],
      ['gtx-260', 'GeForce GTX 260 / GTS 275', 1.2, '\\bgt[sx]\\s?2[67]5?\\d?\\b', GTX900],
      [
        'gf-8800',
        'GeForce 8800 / 9800',
        1,
        '\\b[89]800\\s?gt[sx]?\\b|\\bgt[sx]?\\s?[89]800\\b',
        GTX900,
      ],
      [
        'gf-8600',
        'GeForce 8600 / 7900 and older',
        0.4,
        '\\b(?:8600|7[0-9]00)\\s?g[st]s?\\b|\\bgeforce\\s?(?:6800|7800|8\\d{3})\\b',
        GTX900,
      ],
      [
        'hd-old',
        'Radeon HD 2000-3000 / X1000',
        0.4,
        '\\bhd\\s?[23]\\d00\\b|\\bx1\\d{3}\\b',
        RADEON_OLD,
      ],
      ['hd-5570', 'Radeon HD 5570 / 7570', 1, hd('[57]5[57]0'), RADEON_OLD],
      ['hd-6xxx', 'Radeon HD 6000 series', 2, hd('6(?:[5-8]\\d0|xxx)'), RADEON_OLD],
      [
        'hd-3000',
        'Intel HD Graphics 2000 / 3000',
        0.6,
        '\\bhd\\s?(?:graphics\\s?)?[23]000\\b',
        IGPU,
      ],
    ],
    { selectable: false },
  ),
  ...rows(
    [
      [
        'generic-integrated',
        'Integrated graphics',
        1,
        '\\bintegrated\\b|\\bintel\\s?(?:hd|uhd)\\s?graphics\\b|(?<!not )\\bonboard\\b',
        IGPU,
      ],
      [
        'generic-dx',
        'Any DirectX 9-12 or OpenGL card',
        0.5,
        '\\bdirect\\s?x\\s?(?:9|10|11|12)|\\bdx\\s?(?:9|10|11|12)|\\bopengl\\b|\\bshader model\\b|\\bvulkan\\b',
        IGPU,
      ],
      [
        'generic-vram-low',
        'Up to 1 GB of video memory',
        0.5,
        '\\b(?:64|128|256|512)\\s?mb\\b|\\b1\\s?gb\\b|\\b1024\\s?mb\\b',
        IGPU,
      ],
      ['generic-vram-2', '2 GB of video memory', 3, '\\b2\\s?gb\\b|\\b2048\\s?mb\\b', IGPU],
      ['generic-vram-4', '4 GB of video memory', 7, '\\b4\\s?gb\\b', IGPU],
    ],
    { generic: true, selectable: false },
  ),
];

const RYZEN9000 = 'Ryzen 9000 / 7000 (AM5)';
const RYZEN5000 = 'Ryzen 5000 (AM4)';
const RYZEN_OLD = 'Ryzen 1000-3000 (AM4)';
const AMD_OLD = 'AMD FX / Phenom / Athlon';
const INTEL_NEW = 'Intel Core 12th-14th gen / Ultra';
const INTEL_MID = 'Intel Core 8th-11th gen';
const INTEL_OLD = 'Intel Core 2nd-7th gen and older';

export const cpuTiers: TierEntry[] = [
  ...rows([
    ['ryzen-9-9950x3d', 'Ryzen 9 9950X3D', 'ryzen-9-9950x3d', ryzen('9950', 'x3d'), RYZEN9000],
    ['ryzen-9-9950x', 'Ryzen 9 9950X', 'ryzen-9-9950x', ryzen('9950', 'x'), RYZEN9000],
    ['ryzen-7-9800x3d', 'Ryzen 7 9800X3D', 97, ryzen('9800', 'x3d'), RYZEN9000],
    ['ryzen-7-9700x', 'Ryzen 7 9700X', 'ryzen-7-9700x', ryzen('9700', 'x'), RYZEN9000],
    ['ryzen-5-9600x', 'Ryzen 5 9600X', 'ryzen-5-9600x', ryzen('9600', 'x'), RYZEN9000],
    ['ryzen-9-7950x3d', 'Ryzen 9 7950X3D', 95, ryzen('7950', 'x3d'), RYZEN9000],
    ['ryzen-9-7950x', 'Ryzen 9 7950X', 82, ryzen('7950', 'x'), RYZEN9000],
    ['ryzen-9-7900x3d', 'Ryzen 9 7900X3D', 'ryzen-9-7900x3d', ryzen('7900', 'x3d'), RYZEN9000],
    ['ryzen-9-7900x', 'Ryzen 9 7900X', 80, ryzen('7900', 'x'), RYZEN9000],
    ['ryzen-7-7800x3d', 'Ryzen 7 7800X3D', 'ryzen-7-7800x3d', ryzen('7800', 'x3d'), RYZEN9000],
    ['ryzen-7-7700x', 'Ryzen 7 7700X', 78, ryzen('7700', 'x?'), RYZEN9000],
    ['ryzen-7-8700g', 'Ryzen 7 8700G', 'ryzen-7-8700g', ryzen('8700', 'g'), RYZEN9000],
    ['ryzen-5-7600x3d', 'Ryzen 5 7600X3D', 88, ryzen('7600', 'x3d'), RYZEN9000],
    ['ryzen-5-7600x', 'Ryzen 5 7600X', 74, ryzen('7600', 'x'), RYZEN9000],
    ['ryzen-5-7600', 'Ryzen 5 7600', 'ryzen-5-7600', ryzen('7600'), RYZEN9000],
    ['ryzen-9-5950x', 'Ryzen 9 5950X', 64, ryzen('5950', 'x'), RYZEN5000],
    ['ryzen-9-5900x', 'Ryzen 9 5900X', 63, ryzen('5900', 'x'), RYZEN5000],
    ['ryzen-7-5800x3d', 'Ryzen 7 5800X3D', 'ryzen-7-5800x3d', ryzen('5800', 'x3d'), RYZEN5000],
    ['ryzen-7-5700x3d', 'Ryzen 7 5700X3D', 78, ryzen('5700', 'x3d'), RYZEN5000],
    ['ryzen-7-5800x', 'Ryzen 7 5800X', 62, ryzen('5800', 'x'), RYZEN5000],
    ['ryzen-7-5700x', 'Ryzen 7 5700X', 'ryzen-7-5700x', ryzen('5700', 'x'), RYZEN5000],
    ['ryzen-5-5600x', 'Ryzen 5 5600X', 60, ryzen('5600', 'x'), RYZEN5000],
    ['ryzen-5-5600g', 'Ryzen 5 5600G', 52, ryzen('5600', 'g'), RYZEN5000],
    ['ryzen-5-5600', 'Ryzen 5 5600', 'ryzen-5-5600', ryzen('5600'), RYZEN5000],
    ['ryzen-5-5500', 'Ryzen 5 5500', 'ryzen-5-5500', ryzen('5500'), RYZEN5000],
    ['ryzen-9-3900x', 'Ryzen 9 3900X', 49, ryzen('39[05]0', 'x'), RYZEN_OLD],
    ['ryzen-7-3700x', 'Ryzen 7 3700X / 3800X', 48, ryzen('3[78]00', 'xt?'), RYZEN_OLD],
    ['ryzen-5-3600', 'Ryzen 5 3600 / 3600X', 46, ryzen('3600', 'x?'), RYZEN_OLD],
    ['ryzen-3-3300x', 'Ryzen 3 3300X', 44, ryzen('3300', 'x'), RYZEN_OLD],
    ['ryzen-3-3100', 'Ryzen 3 3100', 38, ryzen('3100'), RYZEN_OLD],
    ['ryzen-5-3400g', 'Ryzen 5 3400G', 34, ryzen('3400', 'g'), RYZEN_OLD],
    ['ryzen-3-3200g', 'Ryzen 3 3200G', 30, ryzen('3200', 'g'), RYZEN_OLD],
    ['ryzen-7-2700x', 'Ryzen 7 2700 / 2700X', 39, ryzen('2700', 'x?'), RYZEN_OLD],
    ['ryzen-5-2600', 'Ryzen 5 2600 / 2600X', 36, ryzen('2600', 'x?'), RYZEN_OLD],
    ['ryzen-5-2400g', 'Ryzen 5 2400G', 29, ryzen('2400', 'g'), RYZEN_OLD],
    ['ryzen-3-2200g', 'Ryzen 3 2200G', 27, ryzen('2200', 'g'), RYZEN_OLD],
    ['ryzen-7-1700', 'Ryzen 7 1700 / 1800X', 34, ryzen('1[78]00', 'x?'), RYZEN_OLD],
    ['ryzen-5-1600', 'Ryzen 5 1600 / 1600X', 32, ryzen('1600', '(?:af|x)?'), RYZEN_OLD],
    ['ryzen-5-1400', 'Ryzen 5 1400 / 1500X', 27, ryzen('1[45]00', 'x?'), RYZEN_OLD],
    ['ryzen-3-1200', 'Ryzen 3 1200 / 1300X', 24, ryzen('1[23]00', 'x?'), RYZEN_OLD],
    ['fx-8350', 'AMD FX-8350 / 8320', 15, '\\bfx\\s?8[0-9]{3}\\b|\\bfx\\s?9[0-9]{3}\\b', AMD_OLD],
    ['fx-6300', 'AMD FX-6300', 13, '\\bfx\\s?6[0-9]{3}\\b', AMD_OLD],
    ['fx-4300', 'AMD FX-4300 / 4100', 9, '\\bfx\\s?4[0-9]{3}\\b', AMD_OLD],
    ['phenom-ii-x6', 'AMD Phenom II X6', 11, '\\bphenom\\s?ii\\s?x6\\b', AMD_OLD],
    [
      'phenom-ii-x4',
      'AMD Phenom II X4',
      9,
      '\\bphenom\\s?ii\\s?x4\\b|\\bathlon\\s?(?:ii\\s?)?x4\\b|\\ba(?:8|10)\\s?\\d{4}k?\\b',
      AMD_OLD,
    ],
    [
      'core-ultra-9-285k',
      'Core Ultra 9 285K',
      'core-ultra-9-285k',
      '\\bultra\\s?9\\s?285k?\\b',
      INTEL_NEW,
    ],
    [
      'core-ultra-7-265k',
      'Core Ultra 7 265K',
      'core-ultra-7-265k',
      '\\bultra\\s?7\\s?265k?\\b',
      INTEL_NEW,
    ],
    [
      'core-ultra-5-245k',
      'Core Ultra 5 245K',
      'core-ultra-5-245k',
      '\\bultra\\s?5\\s?245k?\\b',
      INTEL_NEW,
    ],
    ['core-i9-14900k', 'Core i9-14900K / 13900K', 86, intel('9', '1[34]900'), INTEL_NEW],
    ['core-i7-14700k', 'Core i7-14700K', 'core-i7-14700k', intel('7', '14700'), INTEL_NEW],
    ['core-i7-13700k', 'Core i7-13700K', 82, intel('7', '13700'), INTEL_NEW],
    [
      'core-i5-14600k',
      'Core i5-14600K / 13600K',
      'core-i5-14600k',
      intel('5', '1[34]600'),
      INTEL_NEW,
    ],
    ['core-i5-14400f', 'Core i5-14400 / 14400F', 'core-i5-14400f', intel('5', '14400'), INTEL_NEW],
    ['core-i5-13400', 'Core i5-13400', 62, intel('5', '13400'), INTEL_NEW],
    ['core-i9-12900k', 'Core i9-12900K', 75, intel('9', '12900'), INTEL_NEW],
    ['core-i7-12700k', 'Core i7-12700K', 72, intel('7', '12700'), INTEL_NEW],
    ['core-i5-12600k', 'Core i5-12600K', 66, intel('5', '12600'), INTEL_NEW],
    ['core-i5-12400', 'Core i5-12400 / 12400F', 58, intel('5', '12400'), INTEL_NEW],
    [
      'core-i3-14100f',
      'Core i3-14100 / 14100F',
      'core-i3-14100f',
      intel('3', '1[34]100'),
      INTEL_NEW,
    ],
    ['core-i3-12100', 'Core i3-12100 / 12100F', 50, intel('3', '12100'), INTEL_NEW],
    [
      'core-i9-11900k',
      'Core i9-11900K / i7-11700K',
      56,
      `${intel('9', '11900')}|${intel('7', '11700')}`,
      INTEL_MID,
    ],
    ['core-i5-11400', 'Core i5-11400 / 11600K', 51, intel('5', '11[46]00'), INTEL_MID],
    ['core-i9-10900k', 'Core i9-10900K', 56, intel('9', '10900'), INTEL_MID],
    ['core-i7-10700k', 'Core i7-10700 / 10700K', 54, intel('7', '10700'), INTEL_MID],
    ['core-i5-10400', 'Core i5-10400 / 10600K', 47, intel('5', '10[46]00'), INTEL_MID],
    ['core-i3-10100', 'Core i3-10100', 38, intel('3', '10100'), INTEL_MID],
    ['core-i9-9900k', 'Core i9-9900K', 53, intel('9', '9900'), INTEL_MID],
    ['core-i7-9700k', 'Core i7-9700K', 51, intel('7', '9700'), INTEL_MID],
    ['core-i5-9600k', 'Core i5-9600K', 46, intel('5', '9600'), INTEL_MID],
    ['core-i5-9400f', 'Core i5-9400 / 9400F', 43, intel('5', '9400'), INTEL_MID],
    ['core-i3-9100', 'Core i3-9100 / 9100F', 33, intel('3', '9100'), INTEL_MID],
    ['core-i7-8700k', 'Core i7-8700 / 8700K', 47, intel('7', '8700'), INTEL_MID],
    ['core-i5-8600k', 'Core i5-8600K', 44, intel('5', '8600'), INTEL_MID],
    ['core-i5-8400', 'Core i5-8400 / 8500', 42, intel('5', '8[45]00'), INTEL_MID],
    ['core-i3-8100', 'Core i3-8100 / 8300', 30, intel('3', '8[13]00'), INTEL_MID],
    ['core-i7-7700k', 'Core i7-7700 / 7700K', 37, intel('7', '7700(?!hq)'), INTEL_OLD],
    ['core-i5-7600k', 'Core i5-7600 / 7600K', 32, intel('5', '7600'), INTEL_OLD],
    ['core-i5-7500', 'Core i5-7400 / 7500', 29, intel('5', '7[45]00'), INTEL_OLD],
    ['core-i7-6700k', 'Core i7-6700 / 6700K', 34, intel('7', '6700'), INTEL_OLD],
    ['core-i5-6600k', 'Core i5-6600 / 6600K', 28, intel('5', '6600'), INTEL_OLD],
    ['core-i5-6500', 'Core i5-6400 / 6500', 26, intel('5', '6[45]00'), INTEL_OLD],
    ['core-i3-7100', 'Core i3-6100 / 7100', 21, intel('3', '[67]1\\d0'), INTEL_OLD],
    ['core-i7-4790k', 'Core i7-4770 / 4790K', 30, intel('7', '47[79]0'), INTEL_OLD],
    ['core-i5-4690k', 'Core i5-4590 / 4690K', 23, intel('5', '4[56]90'), INTEL_OLD],
    ['core-i5-4430', 'Core i5-4430 / 4460 / 4570', 21, intel('5', '4[45][3-7]0'), INTEL_OLD],
    [
      'core-i3-4130',
      'Core i3-4130 / 4160',
      15,
      `${intel('3', '41\\d0')}|\\bi3\\s4th gen`,
      INTEL_OLD,
    ],
    ['core-i7-3930k', 'Core i7-3930K', 24, intel('7', '39[3-7]0'), INTEL_OLD],
    ['core-i7-3770', 'Core i7-3770 / 3770K', 23, intel('7', '3770'), INTEL_OLD],
    ['core-i5-3570k', 'Core i5-3470 / 3570K', 21, intel('5', '3[45]70'), INTEL_OLD],
    ['core-i7-2600k', 'Core i7-2600 / 2600K', 20, intel('7', '2600'), INTEL_OLD],
    ['core-i5-2500k', 'Core i5-2400 / 2500K', 17, intel('5', '2[345]00'), INTEL_OLD],
    ['core-i3-2100', 'Core i3-2100 / 3220', 12, intel('3', '(?:21[0-2]0|32[0-4]0)'), INTEL_OLD],
    ['core-i5-750', 'Core i5-650 / 750 / 760', 9, intel('5', '[67][56]0'), INTEL_OLD],
  ]),
  ...rows(
    [
      ['core-i5-8300h', 'Core i5-8300H', 27, '\\bi5\\s?8300h\\b', INTEL_MID],
      [
        'ryzen-u',
        'Ryzen 2000 / 3000 U series (laptop)',
        17,
        '\\bryzen\\s?[3579]\\s?[23][3-7]\\d{2}u\\b',
        RYZEN_OLD,
      ],
      ['core-i7-7700hq', 'Core i7-7700HQ', 26, '\\bi7\\s?7700hq\\b', INTEL_OLD],
      [
        'core-i5-6200u',
        'Core i5 / i3 U series (laptop)',
        12,
        '\\bi[357]\\s?[5-8]\\d{3}u\\b',
        INTEL_OLD,
      ],
      ['core-i3-530', 'Core i3-530 / 540', 7, intel('3', '5[34]0'), INTEL_OLD],
      ['pentium-g4560', 'Pentium G4500 / G4560', 15, '\\bpentium\\s?g4[5-6]\\d0\\b', INTEL_OLD],
      ['pentium-g600', 'Pentium G600 / G800', 7, '\\bpentium\\b[a-z ]*g[68]\\d{2}\\b', INTEL_OLD],
      ['core-2-quad', 'Core 2 Quad', 7, '\\bcore\\s?2\\s?quad\\b|\\bq[69]\\d{3}\\b', INTEL_OLD],
      [
        'core-2-duo',
        'Core 2 Duo',
        4,
        '\\bcore\\s?2\\s?duo\\b|\\bcore2\\s?duo\\b|\\be[4-8]\\d{3}\\b',
        INTEL_OLD,
      ],
      ['phenom-x4', 'AMD Phenom X4 9000', 6, '\\bphenom\\s?(?:x4\\s?)?9\\d50\\b', AMD_OLD],
      ['phenom-x3', 'AMD Phenom X3 / II X2-X3', 5, '\\bphenom\\s?(?:ii\\s?)?x[23]\\b', AMD_OLD],
      [
        'athlon-x2',
        'AMD Athlon 64 X2 / X2',
        3,
        '\\bathlon\\s?(?:64\\s?)?x2\\b|\\bathlon\\s?ii\\s?x[23]\\b',
        AMD_OLD,
      ],
      ['pentium-d', 'Pentium D / 4', 2, '\\bpentium\\s?(?:d|4|iv)\\b', INTEL_OLD],
    ],
    { selectable: false },
  ),
  ...rows(
    [
      ['generic-i7', 'Any Core i7', 22, '\\b(?:core\\s?)?i7\\b', INTEL_OLD],
      ['generic-i5', 'Any Core i5', 17, '\\b(?:core\\s?)?i5\\b|\\b4th gen', INTEL_OLD],
      ['generic-i3', 'Any Core i3', 12, '\\b(?:core\\s?)?i3\\b', INTEL_OLD],
      ['generic-ryzen', 'Any Ryzen', 24, '\\bryzen\\b', RYZEN_OLD],
      ['generic-quad', 'Quad core', 7, '\\bquad[\\s-]?core\\b|\\b4[\\s-]?core', INTEL_OLD],
      ['generic-dual', 'Dual core', 3, '\\bdual[\\s-]?core\\b|\\b2[\\s-]?core', INTEL_OLD],
      [
        'generic-ghz',
        'Any processor of the last fifteen years',
        2,
        '\\d(?:[.,]\\d+)?\\s?[gm]hz\\b|\\b64\\s?bit processor\\b|\\bsse2\\b|\\bx64\\b|\\bx86\\b|\\bsingle core\\b',
        INTEL_OLD,
      ],
    ],
    { generic: true, selectable: false },
  ),
];
