import { useEffect, useRef } from 'react';
import styles from './ChatWindow.module.scss';
import { useAppSelector } from '@/app/store/hooks';
import { selectActiveChat } from '@/entities/chat/model/selectors';
import { MessageBubble } from '@/entities/message/ui/MessageBubble';
import { MessageInput } from '@/features/send-message/MessageInput';
import { useSendMessage } from '@/features/send-message/useSendMessage';

export function ChatWindow() {
  const chat = useAppSelector(selectActiveChat);
  const { send, stop, isStreaming, streamingMessageId } = useSendMessage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      stickToBottomRef.current = near;
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chat?.messages.length, chat?.messages[chat.messages.length - 1]?.content]);

  if (!chat) {
    return (
      <main className={styles.main}>
        <div className={styles.empty}>Нет активного чата</div>
      </main>
    );
  }

  const lastAssistantPending = chat.messages[chat.messages.length - 1]?.pending;

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h2 className={styles.title}>{chat.title}</h2>
      </header>

      <div ref={scrollRef} className={styles.scroll}>
        <div className={styles.inner}>
          {chat.messages.length === 0 && (
            <div className={styles.placeholder}>
              <h3>Начните диалог</h3>
              <p>Задайте вопрос GigaChat — ответ появится здесь.</p>
            </div>
          )}
          {chat.messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              streaming={m.id === streamingMessageId && isStreaming}
            />
          ))}
          {lastAssistantPending && !chat.messages[chat.messages.length - 1]?.content && (
            <div className={styles.typing}><span></span><span></span><span></span></div>
          )}
        </div>
      </div>

      <MessageInput onSend={send} onStop={stop} isStreaming={isStreaming} />
    </main>
  );
}
