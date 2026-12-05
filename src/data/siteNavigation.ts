import type { SiteLocale } from '../context/LocaleContext';

export interface SiteNavItem {
  id: string;
  path: string;
  icon: 'LayoutGrid' | 'FileText' | 'Image' | 'Calculator' | 'Files';
  labelEn: string;
  labelBn: string;
}

export const PRIMARY_NAV_ITEMS: readonly SiteNavItem[] = [
  {
    id: 'all-tools',
    path: '/tools/',
    icon: 'LayoutGrid',
    labelEn: 'All Tools',
    labelBn: 'সব টুলস',
  },
  {
    id: 'pdf',
    path: '/pdf/',
    icon: 'FileText',
    labelEn: 'PDF',
    labelBn: 'পিডিএফ',
  },
  {
    id: 'images',
    path: '/images/',
    icon: 'Image',
    labelEn: 'Images',
    labelBn: 'ছবি',
  },
  {
    id: 'calculators',
    path: '/calculators/',
    icon: 'Calculator',
    labelEn: 'Calculators',
    labelBn: 'ক্যালকুলেটর',
  },
  {
    id: 'forms',
    path: '/forms/',
    icon: 'Files',
    labelEn: 'Forms',
    labelBn: 'ফরম',
  },
];

export function getNavItemLabel(item: SiteNavItem, locale: SiteLocale): string {
  return locale === 'bn' ? item.labelBn : item.labelEn;
}

export function isNavItemActive(itemPath: string, currentPath: string): boolean {
  if (currentPath === itemPath) return true;
  if (itemPath === '/tools/') return false;
  return currentPath.startsWith(itemPath);
}
