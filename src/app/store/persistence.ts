import type { ChatsState } from '@/entities/chat/model/slice';
import { STORAGE_KEY } from '@/shared/config/constants';

interface StoreLike {
  subscribe: (listener: () => void) => () => void;
  getState: () => { chats: ChatsState };
}

export function loadPersistedState(): ChatsState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChatsState;
    return parsed;
  } catch (e) {
    console.warn('Failed to load persisted state', e);
    return null;
  }
}

export function attachPersistence(store: StoreLike) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  store.subscribe(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        const state = store.getState().chats;
        const toSave: ChatsState = {
          ...state,
          chats: state.chats.map((c) => ({
            ...c,
            messages: c.messages.map((m) => ({ ...m, pending: false })),
          })),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch (e) {
        console.warn('Failed to persist state', e);
      }
    }, 250);
  });
}
