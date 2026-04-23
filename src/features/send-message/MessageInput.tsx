import { useRef, useState } from 'react';
import styles from './MessageInput.module.scss';
import { Button } from '@/shared/ui/Button';
import type { Attachment } from '@/entities/message/model/types';
import { ImageAttachButton } from '@/features/upload-image/ImageAttachButton';

interface Props {
  onSend: (text: string, attachments?: Attachment[]) => void;
  onStop: () => void;
  isStreaming: boolean;
}

export function MessageInput({ onSend, onStop, isStreaming }: Props) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const taRef = useRef<HTMLTextAreaElement>(null);

  const resize = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 240) + 'px';
  };

  const handleSend = () => {
    if (isStreaming) return;
    const value = text.trim();
    if (!value && attachments.length === 0) return;
    onSend(value, attachments.length ? attachments : undefined);
    setText('');
    setAttachments([]);
    if (taRef.current) taRef.current.style.height = 'auto';
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles.wrap}>
      {attachments.length > 0 && (
        <div className={styles.attachments}>
          {attachments.map((a) => (
            <div key={a.id} className={styles.attachment}>
              {a.preview ? <img src={a.preview} alt={a.name} /> : <span>{a.name}</span>}
              <button
                className={styles.remove}
                onClick={() => setAttachments(attachments.filter((x) => x.id !== a.id))}
                aria-label="Удалить"
              >×</button>
            </div>
          ))}
        </div>
      )}
      <div className={styles.inputRow}>
        <ImageAttachButton onUploaded={(a) => setAttachments((prev) => [...prev, a])} />
        <textarea
          ref={taRef}
          className={styles.textarea}
          placeholder="Сообщение GigaChat… (Enter — отправить, Shift+Enter — новая строка)"
          value={text}
          onChange={(e) => { setText(e.target.value); resize(); }}
          onKeyDown={onKeyDown}
          rows={1}
        />
        {isStreaming ? (
          <Button variant="danger" onClick={onStop}>■ Остановить</Button>
        ) : (
          <Button variant="primary" onClick={handleSend} disabled={!text.trim() && attachments.length === 0}>
            Отправить
          </Button>
        )}
      </div>
      <div className={styles.hint}>
        Нажмите Enter для отправки. Shift+Enter — перенос строки.
      </div>
    </div>
  );
}
