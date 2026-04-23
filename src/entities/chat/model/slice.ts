import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuid } from 'uuid';
import type { Chat, ChatSettings } from './types';
import type { Attachment, Message } from '@/entities/message/model/types';
import { DEFAULT_SETTINGS } from '@/shared/config/constants';

export interface ChatsState {
  chats: Chat[];
  activeChatId: string | null;
  searchQuery: string;
  settings: ChatSettings;
}

const initialState: ChatsState = {
  chats: [],
  activeChatId: null,
  searchQuery: '',
  settings: DEFAULT_SETTINGS,
};

const now = () => Date.now();

const slice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    hydrate(state, action: PayloadAction<Partial<ChatsState>>) {
      Object.assign(state, action.payload);
      if (!state.settings) state.settings = DEFAULT_SETTINGS;
      if (!state.chats) state.chats = [];
    },
    createChat: {
      prepare: () => ({ payload: { id: uuid(), createdAt: now() } }),
      reducer(state, action: PayloadAction<{ id: string; createdAt: number }>) {
        const { id, createdAt } = action.payload;
        state.chats.unshift({
          id,
          title: 'Новый чат',
          createdAt,
          updatedAt: createdAt,
          messages: [],
        });
        state.activeChatId = id;
      },
    },
    setActiveChat(state, action: PayloadAction<string>) {
      state.activeChatId = action.payload;
    },
    deleteChat(state, action: PayloadAction<string>) {
      state.chats = state.chats.filter((c) => c.id !== action.payload);
      if (state.activeChatId === action.payload) {
        state.activeChatId = state.chats[0]?.id ?? null;
      }
    },
    renameChat(state, action: PayloadAction<{ id: string; title: string }>) {
      const chat = state.chats.find((c) => c.id === action.payload.id);
      if (chat) {
        chat.title = action.payload.title;
        chat.updatedAt = now();
      }
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    appendMessage(
      state,
      action: PayloadAction<{
        chatId: string;
        role: 'user' | 'assistant';
        content: string;
        attachments?: Attachment[];
        pending?: boolean;
        id?: string;
      }>,
    ) {
      const chat = state.chats.find((c) => c.id === action.payload.chatId);
      if (!chat) return;
      const msg: Message = {
        id: action.payload.id ?? uuid(),
        role: action.payload.role,
        content: action.payload.content,
        createdAt: now(),
        attachments: action.payload.attachments,
        pending: action.payload.pending,
      };
      chat.messages.push(msg);
      chat.updatedAt = now();
    },
    appendToMessage(state, action: PayloadAction<{ chatId: string; messageId: string; delta: string }>) {
      const chat = state.chats.find((c) => c.id === action.payload.chatId);
      const msg = chat?.messages.find((m) => m.id === action.payload.messageId);
      if (msg) {
        msg.content += action.payload.delta;
        if (chat) chat.updatedAt = now();
      }
    },
    finalizeMessage(state, action: PayloadAction<{ chatId: string; messageId: string; error?: string }>) {
      const chat = state.chats.find((c) => c.id === action.payload.chatId);
      const msg = chat?.messages.find((m) => m.id === action.payload.messageId);
      if (msg) {
        msg.pending = false;
        if (action.payload.error) msg.error = action.payload.error;
      }
    },
    updateSettings(state, action: PayloadAction<Partial<ChatSettings>>) {
      state.settings = { ...state.settings, ...action.payload };
    },
    clearAll(state) {
      state.chats = [];
      state.activeChatId = null;
    },
  },
});

export const chatsReducer = slice.reducer;
export const chatsActions = slice.actions;
