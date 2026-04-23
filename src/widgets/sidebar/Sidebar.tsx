import { useState } from 'react';
import styles from './Sidebar.module.scss';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { chatsActions } from '@/entities/chat/model/slice';
import {
  selectActiveChatId,
  selectFilteredChats,
} from '@/entities/chat/model/selectors';
import { ChatListItem } from '@/entities/chat/ui/ChatListItem';
import { SearchBar } from '@/features/search-chats/SearchBar';
import { DeleteChatDialog } from '@/features/delete-chat/DeleteChatDialog';
import { Button } from '@/shared/ui/Button';
import { SettingsPanel } from '@/features/chat-settings/SettingsPanel';

export function Sidebar() {
  const dispatch = useAppDispatch();
  const chats = useAppSelector(selectFilteredChats);
  const activeId = useAppSelector(selectActiveChatId);
  const [toDelete, setToDelete] = useState<{ id: string; title: string } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>⚡ GigaChat UI</div>
        <Button variant="primary" size="sm" onClick={() => dispatch(chatsActions.createChat())}>
          + Новый
        </Button>
      </div>

      <SearchBar />

      <div className={styles.list}>
        {chats.length === 0 && (
          <div className={styles.empty}>Ничего не найдено</div>
        )}
        {chats.map((c) => (
          <ChatListItem
            key={c.id}
            chat={c}
            active={c.id === activeId}
            onClick={() => dispatch(chatsActions.setActiveChat(c.id))}
            onRename={(title) => dispatch(chatsActions.renameChat({ id: c.id, title }))}
            onDelete={() => setToDelete({ id: c.id, title: c.title })}
          />
        ))}
      </div>

      <div className={styles.footer}>
        <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)}>⚙ Настройки</Button>
      </div>

      <DeleteChatDialog
        open={!!toDelete}
        title={toDelete?.title ?? ''}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && dispatch(chatsActions.deleteChat(toDelete.id))}
      />

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </aside>
  );
}
