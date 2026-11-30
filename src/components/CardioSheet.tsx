import { useEffect, useState } from 'react';
import type { CardioSession, CardioStatus, CardioType } from '../types';
import { useAppStore } from '../lib/store';
import { CARDIO_TYPES } from '../lib/cardio';
import { dateLabel, todayStr } from '../lib/date';
import { uid } from '../lib/id';
import { Sheet } from './Sheet';
import { Icon } from './Icon';

interface CardioSheetProps {
  open: boolean;
  date: string;
  initial?: CardioSession | null;
  onClose: () => void;
  onSaved?: () => void;
}

export function CardioSheet({ open, date, initial, onClose, onSaved }: CardioSheetProps) {
  const saveCardioSession = useAppStore((state) => state.saveCardioSession);
  const [type, setType] = useState<CardioType>('跑步');
  const [duration, setDuration] = useState('30');
  const [distance, setDistance] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<CardioStatus>('planned');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setType(initial.type);
      setDuration(String(initial.durationMinutes));
      setDistance(initial.distanceKm ? String(initial.distanceKm) : '');
      setNote(initial.note ?? '');
      setStatus(initial.status);
    } else {
      setType('跑步');
      setDuration('30');
      setDistance('');
      setNote('');
      setStatus(date < todayStr() ? 'completed' : 'planned');
    }
    setError('');
  }, [open, initial, date]);

  const save = () => {
    const durationMinutes = Number(duration);
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1 || durationMinutes > 600) {
      setError('时长请输入 1–600 分钟');
      return;
    }
    const distanceValue = distance.trim() === '' ? undefined : Number(distance.replace(',', '.'));
    if (
      distanceValue !== undefined &&
      (!Number.isFinite(distanceValue) || distanceValue < 0 || distanceValue > 999)
    ) {
      setError('距离请输入 0–999 km 之间的数字');
      return;
    }
    const session: CardioSession = {
      id: initial?.id ?? uid('cardio'),
      date,
      type,
      durationMinutes: Math.round(durationMinutes),
      distanceKm: distanceValue,
      note: note.trim() || undefined,
      status,
      createdAt: initial?.createdAt ?? Date.now(),
      completedAt: status === 'completed' ? initial?.completedAt ?? Date.now() : undefined,
    };
    saveCardioSession(session);
    onClose();
    onSaved?.();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={initial ? '编辑有氧' : '添加有氧'}
      subtitle={`${dateLabel(date)} · 与力量训练分开记录`}
      footer={
        <div className="button-row">
          <button className="btn btn--ghost" type="button" onClick={onClose}>
            取消
          </button>
          <button className="btn btn--primary" type="button" onClick={save}>
            保存
          </button>
        </div>
      }
    >
      <div className="notice notice--soft">
        <Icon name="activity" size={16} />
        <p>有氧只记录时长、距离和备注，不会混入力量训练的动作和组数。</p>
      </div>

      <div className="field">
        <span>项目</span>
        <div className="chip-row chip-row--wrap">
          {CARDIO_TYPES.map((item) => (
            <button
              key={item}
              className={`chip ${type === item ? 'is-active' : ''}`}
              type="button"
              onClick={() => setType(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="two-fields">
        <label className="field">
          <span>时长（分钟）</span>
          <input
            type="number"
            min={1}
            max={600}
            inputMode="numeric"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            placeholder="30"
          />
        </label>
        <label className="field">
          <span>距离（km，可选）</span>
          <input
            type="text"
            inputMode="decimal"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
            placeholder="例如 5.0"
          />
        </label>
      </div>

      <div className="field">
        <span>状态</span>
        <div className="segmented segmented--compact">
          <button
            className={status === 'planned' ? 'is-active' : ''}
            type="button"
            onClick={() => setStatus('planned')}
          >
            计划
          </button>
          <button
            className={status === 'completed' ? 'is-active' : ''}
            type="button"
            onClick={() => setStatus('completed')}
          >
            已完成
          </button>
        </div>
      </div>

      <label className="field">
        <span>备注（可选）</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="配速、路线、身体感觉……"
        />
      </label>

      {error && <p className="form-error">{error}</p>}
    </Sheet>
  );
}
