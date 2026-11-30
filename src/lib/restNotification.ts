import { Capacitor, registerPlugin } from '@capacitor/core';
import type { RestTimer } from '../types';

interface RestNotificationPlugin {
  show(options: {
    id: number;
    endAt: number;
    title: string;
    body: string;
    shortText?: string;
  }): Promise<void>;
  cancel(options: { id: number }): Promise<void>;
  openNotificationSettings(): Promise<void>;
}

const RestNotification = registerPlugin<RestNotificationPlugin>('RestNotification');

export function showRestCountdown(timer: RestTimer): void {
  if (!Capacitor.isNativePlatform()) return;
  void RestNotification.show({
    id: timer.notificationId,
    endAt: timer.endsAt,
    title: '组间休息',
    body: `${timer.exerciseName} · ${timer.nextLabel}`,
    shortText: '组间休息',
  }).catch(() => {
    // 通知权限被拒绝或系统不支持时保留应用内计时
  });
}

export function cancelRestCountdown(id: number): void {
  if (!Capacitor.isNativePlatform()) return;
  void RestNotification.cancel({ id }).catch(() => {
    // 通知可能已经被清除或系统忽略
  });
}

export async function openNotificationSettings(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await RestNotification.openNotificationSettings();
}
