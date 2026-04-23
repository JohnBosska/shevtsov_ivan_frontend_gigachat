import styles from './SearchBar.module.scss';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { chatsActions } from '@/entities/chat/model/slice';
import { selectSearchQuery } from '@/entities/chat/model/selectors';

export function SearchBar() {
  const dispatch = useAppDispatch();
  const query = useAppSelector(selectSearchQuery);
  return (
    <div className={styles.wrap}>
      <input
        className={styles.input}
        placeholder="Поиск по чатам…"
        value={query}
        onChange={(e) => dispatch(chatsActions.setSearchQuery(e.target.value))}
      />
      {query && (
        <button
          className={styles.clear}
          onClick={() => dispatch(chatsActions.setSearchQuery(''))}
          aria-label="Очистить"
        >×</button>
      )}
    </div>
  );
}
