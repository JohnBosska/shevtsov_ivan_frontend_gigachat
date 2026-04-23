export const DEFAULT_MODEL = 'GigaChat';

export const DEFAULT_SYSTEM_PROMPT =
  'Ты — дружелюбный и полезный ассистент. Отвечай на русском, оформляй ответы с Markdown: используй заголовки, списки и блоки кода, когда это уместно.';

export const DEFAULT_SETTINGS = {
  model: DEFAULT_MODEL,
  temperature: 1.0,
  top_p: 0.9,
  max_tokens: 2048,
  repetition_penalty: 1.0,
  system_prompt: DEFAULT_SYSTEM_PROMPT,
};

export const STORAGE_KEY = 'gigachat-ui-v1';
