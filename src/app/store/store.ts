import { configureStore } from '@reduxjs/toolkit';
import { chatsReducer, chatsActions } from '@/entities/chat/model/slice';
import { loadPersistedState, attachPersistence } from './persistence';

const preloadedState = loadPersistedState();

export const store = configureStore({
  reducer: { chats: chatsReducer },
  preloadedState: preloadedState ? { chats: preloadedState } : undefined,
  middleware: (gDM) =>
    gDM({
      serializableCheck: false,
    }),
});

attachPersistence(store);

// Убедимся, что всегда есть хотя бы один чат
if (store.getState().chats.chats.length === 0) {
  store.dispatch(chatsActions.createChat());
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
