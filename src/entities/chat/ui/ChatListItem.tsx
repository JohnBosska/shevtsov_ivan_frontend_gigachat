import { useEffect, useRef, useState } from 'react';
import styles from './ChatListItem.module.scss';
import { cn } from '@/shared/lib/cn';
import type { Chat } from '../model/types';

interface Props {
  chat: Chat;
  active: boolean;
  onClick: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

export function ChatListItem({ chat, active, onClick, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setDraft(chat.title), [chat.title]);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const commit = () => {
    const v = draft.trim() || 'Без названия';
    if (v !== chat.title) onRename(v);
    setEditing(false);
  };

  return (
    <div
      className={cn(styles.item, active && styles.active)}
      onClick={() => !editing && onClick()}
    >
      {editing ? (
        <input
          ref={inputRef}
          className={styles.input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') { setDraft(chat.title); setEditing(false); }
          }}
        />
      ) : (
        <span className={styles.title} title={chat.title}>{chat.title}</span>
      )}

      <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.iconBtn}
          title="Переименовать"
          onClick={() => setEditing(true)}
          aria-label="Переименовать"
        >✎</button>
        <button
          className={styles.iconBtn}
          title="Удалить"
          onClick={onDelete}
          aria-label="Удалить"
        >🗑</button>
      </div>
    </div>
  );
}
