import type { ChatCompletionRequest } from './gigachat';

export interface StreamHandlers {
  onToken: (chunk: string) => void;
  onDone?: () => void;
  onError?: (e: unknown) => void;
}

/**
 * Parses OpenAI-compatible SSE stream from /chat/completions.
 * Returns an AbortController so the caller can stop generation.
 */
export function streamChatCompletion(
  req: ChatCompletionRequest,
  handlers: StreamHandlers,
): AbortController {
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch('/api/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ ...req, stream: true }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${text}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let nlIndex: number;
        while ((nlIndex = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, nlIndex).trimEnd();
          buffer = buffer.slice(nlIndex + 1);
          if (!line || !line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') {
            handlers.onDone?.();
            return;
          }
          try {
            const json = JSON.parse(payload);
            const delta = json?.choices?.[0]?.delta?.content
              ?? json?.choices?.[0]?.message?.content
              ?? '';
            if (delta) handlers.onToken(delta);
          } catch {
            // skip malformed chunks
          }
        }
      }
      handlers.onDone?.();
    } catch (e) {
      if ((e as { name?: string }).name === 'AbortError') {
        handlers.onDone?.();
        return;
      }
      handlers.onError?.(e);
    }
  })();

  return controller;
}
