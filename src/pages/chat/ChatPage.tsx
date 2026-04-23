import { Sidebar } from '@/widgets/sidebar/Sidebar';
import { ChatWindow } from '@/widgets/chat-window/ChatWindow';
import styles from './ChatPage.module.scss';

export function ChatPage() {
  return (
    <div className={styles.page}>
      <Sidebar />
      <ChatWindow />
    </div>
  );
}
