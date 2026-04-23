export type MessageRole = 'user' | 'assistant' | 'system';

export interface Attachment {
  id: string;
  name: string;
  mime: string;
  /** data URL preview — для отображения в чате */
  preview?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  attachments?: Attachment[];
  /** true пока стримится ответ */
  pending?: boolean;
  error?: string;
}
