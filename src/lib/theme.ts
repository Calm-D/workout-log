import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeId } from '../types';
import { setSystemBarAppearance } from './safeArea';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  background: string;
  surface: string;
  accent: string;
  secondary?: string;
  text: string;
}

export const THEMES: ThemeOption[] = [
  {
    id: 'dark',
    name: '夜黑',
    description: '深黑与荧光绿',
    background: '#080a0e',
    surface: '#141920',
    accent: '#c8f45c',
    text: '#f1f4ef',
  },
  {
    id: 'midnight',
    name: '深蓝',
    description: '蓝黑与冰蓝',
    background: '#050b14',
    surface: '#101c2d',
    accent: '#7aa7ff',
    text: '#edf4ff',
  },
  {
    id: 'warm',
    name: '暖棕',
    description: '棕黑与琥珀',
    background: '#0e0a07',
    surface: '#211810',
    accent: '#ffb35c',
    text: '#f7efe5',
  },
  {
    id: 'rosequartz',
    name: '玫瑰金',
    description: '深梅子与玫瑰金',
    background: '#170d11',
    surface: '#2a1a22',
    accent: '#e8a6a1',
    secondary: '#e8b86d',
    text: '#f9eef1',
  },
  {
    id: 'light',
    name: '米白',
    description: '暖白与森绿',
    background: '#f2f0e8',
    surface: '#ffffff',
    accent: '#2f7a55',
    text: '#17201a',
  },
  {
    id: 'sakura',
    name: '樱花奶白',
    description: '奶白与深玫瑰',
    background: '#fbf4f5',
    surface: '#ffffff',
    accent: '#b34a6a',
    text: '#241a1e',
  },
];

const LIGHT_THEMES = new Set<ThemeId>(['light', 'sakura']);

export function normalizeTheme(theme?: ThemeId): ThemeId {
  return THEMES.some((item) => item.id === theme) ? (theme as ThemeId) : 'dark';
}

export function isLightTheme(theme: ThemeId): boolean {
  return LIGHT_THEMES.has(theme);
}

export function applyTheme(theme?: ThemeId): void {
  const id = normalizeTheme(theme);
  const root = document.documentElement;
  root.dataset.theme = id;
  root.style.colorScheme = isLightTheme(id) ? 'light' : 'dark';

  if (!Capacitor.isNativePlatform()) return;

  const lightIcons = !isLightTheme(id);
  void StatusBar.setStyle({ style: lightIcons ? Style.Light : Style.Dark }).catch(() => {
    // 原生状态栏插件不可用时由下面的窗口控制器兜底
  });
  void setSystemBarAppearance({ lightIcons }).catch(() => {
    // Web 或旧系统没有该能力时忽略
  });
}
