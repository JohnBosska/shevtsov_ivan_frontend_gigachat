import type { RootState } from '@/app/store/store';

export const selectAllChats = (s: RootState) => s.chats.chats;
export const selectActiveChatId = (s: RootState) => s.chats.activeChatId;
export const selectActiveChat = (s: RootState) =>
  s.chats.chats.find((c) => c.id === s.chats.activeChatId) ?? null;
export const selectSearchQuery = (s: RootState) => s.chats.searchQuery;
export const selectSettings = (s: RootState) => s.chats.settings;

export const selectFilteredChats = (s: RootState) => {
  const q = s.chats.searchQuery.trim().toLowerCase();
  if (!q) return s.chats.chats;
  return s.chats.chats.filter((c) => {
    if (c.title.toLowerCase().includes(q)) return true;
    return c.messages.some((m) => m.content.toLowerCase().includes(q));
  });
};
