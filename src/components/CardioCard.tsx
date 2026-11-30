import type { CardioSession } from '../types';
import { cardioAmountLabel } from '../lib/cardio';
import { Icon } from './Icon';

interface CardioCardProps {
  session: CardioSession;
  onEdit: (session: CardioSession) => void;
  onDelete: (session: CardioSession) => void;
  onToggle: (session: CardioSession) => void;
}

export function CardioCard({ session, onEdit, onDelete, onToggle }: CardioCardProps) {
  const completed = session.status === 'completed';
  return (
    <article className={`cardio-card ${completed ? 'is-completed' : ''}`}>
      <div className="cardio-card__head">
        <div className="cardio-card__title">
          <span className="cardio-card__icon">
            <Icon name="activity" size={19} />
          </span>
          <div>
            <strong>{session.type}</strong>
            <small>{cardioAmountLabel(session)}</small>
          </div>
        </div>
        <span className={`status-pill ${completed ? 'status-pill--done' : 'status-pill--planned'}`}>
          {completed ? '已完成' : '已安排'}
        </span>
      </div>
      {session.note && <p className="cardio-card__note">{session.note}</p>}
      <div className="cardio-card__actions">
        <button className="text-button" type="button" onClick={() => onToggle(session)}>
          {completed ? '改回计划' : '标记完成'}
        </button>
        <button className="text-button" type="button" onClick={() => onEdit(session)}>
          编辑
        </button>
        <button
          className="text-button text-button--accent button-danger-text"
          type="button"
          onClick={() => onDelete(session)}
        >
          删除
        </button>
      </div>
    </article>
  );
}
