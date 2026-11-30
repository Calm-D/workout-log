import type { CardioSession, CardioType } from '../types';

export const CARDIO_TYPES: CardioType[] = [
  '跑步',
  '快走',
  '骑行',
  '游泳',
  '跳绳',
  '爬楼',
  '椭圆机',
  '其他',
];

export function cardioTypeLabel(type: CardioType): string {
  return type;
}

export function cardioAmountLabel(session: CardioSession): string {
  const parts = [`${session.durationMinutes} 分钟`];
  if (session.distanceKm && session.distanceKm > 0) {
    parts.push(`${session.distanceKm} km`);
  }
  return parts.join(' · ');
}
