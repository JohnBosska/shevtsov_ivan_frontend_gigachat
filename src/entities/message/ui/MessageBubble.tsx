import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import type { Message } from '../model/types';
import styles from './MessageBubble.module.scss';
import { cn } from '@/shared/lib/cn';
import { CopyButton } from '@/features/copy-message/CopyButton';

interface Props {
  message: Message;
  streaming?: boolean;
}

export function MessageBubble({ message, streaming }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={cn(styles.row, isUser ? styles.user : styles.assistant)}>
      <div className={styles.avatar}>{isUser ? 'Вы' : 'GC'}</div>
      <div className={styles.bubbleWrap}>
        <div className={styles.bubble}>
          {message.attachments && message.attachments.length > 0 && (
            <div className={styles.attachments}>
              {message.attachments.map((a) =>
                a.preview ? (
                  <img key={a.id} src={a.preview} alt={a.name} className={styles.thumb} />
                ) : (
                  <div key={a.id} className={styles.file}>{a.name}</div>
                ),
              )}
            </div>
          )}

          {isUser ? (
            <div className={styles.plain}>{message.content}</div>
          ) : (
            <div className={styles.markdown}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  a: ({ node: _n, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
                }}
              >
                {message.content || (streaming ? '' : '')}
              </ReactMarkdown>
              {streaming && <span className={styles.caret} aria-hidden />}
            </div>
          )}

          {message.error && <div className={styles.error}>Ошибка: {message.error}</div>}
        </div>

        {!isUser && message.content && !streaming && (
          <div className={styles.actions}>
            <CopyButton text={message.content} />
          </div>
        )}
      </div>
    </div>
  );
}
