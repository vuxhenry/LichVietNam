/**
 * v4.0 Vietnamese Fine-Art Color Palettes (4 Curated Themes, each with Light & Warm Lacquer Dark Mode).
 */

export type ColorThemeId = 'son_mai' | 'ngoc_bich' | 'lam_cham' | 'tram_huong';

export interface ColorThemeMeta {
  id: ColorThemeId;
  name: string;
  subtitle: string;
  swatches: readonly [string, string, string, string]; // [canvas, accent, gold, jade]
  statusBarLight: string;
  statusBarDark: string;
}

export const COLOR_THEMES: ReadonlyArray<ColorThemeMeta> = [
  {
    id: 'son_mai',
    name: 'Sơn Mài & Giấy Dó',
    subtitle: 'Đỏ son hoàng gia, giấy dó ấm & sơn mài thếp vàng',
    swatches: ['#F7F3EC', '#B91C1C', '#A66E14', '#0F6E4A'],
    statusBarLight: '#F7F3EC',
    statusBarDark: '#0F0D0C',
  },
  {
    id: 'ngoc_bich',
    name: 'Ngọc Bích Cố Đô',
    subtitle: 'Sứ trắng ngà & xanh ngọc bích dịu mắt',
    swatches: ['#F2F7F5', '#0F6B54', '#A67526', '#B91C1C'],
    statusBarLight: '#F2F7F5',
    statusBarDark: '#0B1210',
  },
  {
    id: 'lam_cham',
    name: 'Lam Chàm Chu Đậu',
    subtitle: 'Gốm men lam thanh lịch & ánh vàng cổ',
    swatches: ['#F2F5FA', '#1E3A63', '#AD7B14', '#0F6E4A'],
    statusBarLight: '#F2F5FA',
    statusBarDark: '#0B0F17',
  },
  {
    id: 'tram_huong',
    name: 'Trầm Hương & Giấy Cổ',
    subtitle: 'Nâu trầm ấm cúng, giấy cổ & vàng mật ong',
    swatches: ['#F5EFE4', '#6E3F24', '#A86B12', '#176B4C'],
    statusBarLight: '#F5EFE4',
    statusBarDark: '#120E0B',
  },
];

export function getColorThemeMeta(id: ColorThemeId): ColorThemeMeta {
  return COLOR_THEMES.find((t) => t.id === id) ?? COLOR_THEMES[0];
}
