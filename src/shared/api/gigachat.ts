import axios from 'axios';

export const http = axios.create({ baseURL: '/api', timeout: 30_000 });

export interface GigaChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  attachments?: string[];
}

export interface ChatCompletionRequest {
  model: string;
  messages: GigaChatMessage[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  repetition_penalty?: number;
  stream?: boolean;
}

export interface ModelInfo {
  id: string;
  object: string;
  owned_by: string;
}

export async function fetchModels(): Promise<ModelInfo[]> {
  const { data } = await http.get('/models');
  return data.data ?? [];
}

export async function uploadFile(file: File): Promise<{ id: string }> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('purpose', 'general');
  const { data } = await http.post('/files', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data;
}

export async function chatCompletion(req: ChatCompletionRequest): Promise<string> {
  const { data } = await http.post('/chat/completions', { ...req, stream: false });
  return data?.choices?.[0]?.message?.content ?? '';
}
