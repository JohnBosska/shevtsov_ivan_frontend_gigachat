import { useCallback, useRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { chatsActions } from '@/entities/chat/model/slice';
import { selectActiveChat, selectSettings } from '@/entities/chat/model/selectors';
import { streamChatCompletion } from '@/shared/api/streaming';
import type { Attachment } from '@/entities/message/model/types';
import type { GigaChatMessage } from '@/shared/api/gigachat';

function buildTitleFromText(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Новый чат';
  return clean.length > 48 ? clean.slice(0, 48) + '…' : clean;
}

export function useSendMessage() {
  const dispatch = useAppDispatch();
  const chat = useAppSelector(selectActiveChat);
  const settings = useAppSelector(selectSettings);
  const [isStreaming, setStreaming] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (text: string, attachments?: Attachment[]) => {
      if (!chat) return;
      const content = text.trim();
      if (!content && (!attachments || attachments.length === 0)) return;

      const isFirst = chat.messages.length === 0;

      dispatch(
        chatsActions.appendMessage({
          chatId: chat.id,
          role: 'user',
          content,
          attachments,
        }),
      );

      if (isFirst) {
        dispatch(chatsActions.renameChat({ id: chat.id, title: buildTitleFromText(content) }));
      }

      const assistantId = uuid();
      dispatch(
        chatsActions.appendMessage({
          chatId: chat.id,
          role: 'assistant',
          content: '',
          pending: true,
          id: assistantId,
        }),
      );

      const history: GigaChatMessage[] = [
        { role: 'system', content: settings.system_prompt },
        ...chat.messages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
          ...(m.attachments && m.attachments.length
            ? { attachments: m.attachments.map((a) => a.id) }
            : {}),
        })),
        {
          role: 'user',
          content,
          ...(attachments && attachments.length ? { attachments: attachments.map((a) => a.id) } : {}),
        },
      ];

      setStreaming(true);
      setStreamingMessageId(assistantId);

      const controller = streamChatCompletion(
        {
          model: settings.model,
          messages: history,
          temperature: settings.temperature,
          top_p: settings.top_p,
          max_tokens: settings.max_tokens,
          repetition_penalty: settings.repetition_penalty,
          stream: true,
        },
        {
          onToken: (delta) => {
            dispatch(chatsActions.appendToMessage({ chatId: chat.id, messageId: assistantId, delta }));
          },
          onDone: () => {
            dispatch(chatsActions.finalizeMessage({ chatId: chat.id, messageId: assistantId }));
            setStreaming(false);
            setStreamingMessageId(null);
            controllerRef.current = null;
          },
          onError: (e) => {
            const msg = e instanceof Error ? e.message : String(e);
            dispatch(
              chatsActions.finalizeMessage({ chatId: chat.id, messageId: assistantId, error: msg }),
            );
            setStreaming(false);
            setStreamingMessageId(null);
            controllerRef.current = null;
          },
        },
      );

      controllerRef.current = controller;
    },
    [chat, dispatch, settings],
  );

  const stop = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  return { send, stop, isStreaming, streamingMessageId };
}
