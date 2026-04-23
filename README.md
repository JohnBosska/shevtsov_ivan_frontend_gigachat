# GigaChat UI

ChatGPT-подобный интерфейс для публичного API **GigaChat** от Сбера.
Итоговое домашнее задание по дисциплине «Основы frontend-разработки».

## ✨ Функциональность

### Интерфейс чата
- 💬 Область сообщений и поле ввода
- 👤 Визуальное разделение пользователя и ассистента (разные аватары, фон)
- 📝 **Markdown** в ответах (заголовки, списки, таблицы, ссылки, `inline-код`)
- 🌈 **Подсветка синтаксиса** в блоках кода (highlight.js, тема `github-dark`)
- ⏳ Индикатор печати (typing indicator) + мигающий курсор в стриме
- ⬇️ Автоскролл к последнему сообщению (с «умной» привязкой к низу)
- 📋 Кнопка «Копировать» на каждом ответе ассистента
- ⛔ **Стоп-генерация** — прерывает SSE-стрим по `AbortController`

### Управление чатами
- 🗂 Сайдбар со всеми чатами
- ➕ Новый чат с автогенерацией названия из первого сообщения
- 🔀 Переключение между чатами без потери данных
- ✎ Inline-редактирование названия и 🗑 удаление с модальным подтверждением
- 🔎 Поиск по названию **и** содержимому сообщений
- 💾 Персистентность в `localStorage` (debounce 250 мс)

### GigaChat API
- 🔐 OAuth 2.0 через прокси-сервер (кэш токена до `expires_at`)
- 🌊 **Streaming / SSE** (`stream: true`) с пар­сингом `data:` и `[DONE]`
- 🧠 Контекст (`system` + все `user`/`assistant` предыдущих сообщений)
- ⚙️ Настройки: `model`, `temperature`, `top_p`, `max_tokens`, `repetition_penalty`, system prompt
- 📑 `GET /models` — реальный список моделей в селекте настроек
- 🖼 **Multimodal** — загрузка изображений через `POST /files` и передача в `attachments`

## 🧱 Стек

- **React 18 + TypeScript + Vite**
- **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) + хуки `useAppDispatch`/`useAppSelector`
- **SCSS Modules**
- **Axios** для REST, **Fetch API** + `ReadableStream` для SSE-стрима
- **react-markdown** + `remark-gfm` + `rehype-highlight` + **highlight.js**
- **Express** + `multer` + `cors` — прокси для GigaChat API
- Архитектура: **Feature-Sliced Design** — `app / pages / widgets / features / entities / shared`

## 📁 Структура

```
src/
├── app/                     # провайдеры, стор, глобальные стили
│   ├── App.tsx
│   ├── providers/StoreProvider.tsx
│   ├── store/{store,hooks,persistence}.ts
│   └── styles/{global,variables}.scss
├── pages/chat/              # ChatPage
├── widgets/                 # Sidebar, ChatWindow
├── features/                # send-message, stop-generation, copy-message,
│                            # edit-chat-title (в ChatListItem), delete-chat,
│                            # search-chats, upload-image, chat-settings
├── entities/                # chat (slice, selectors, UI), message (types, UI)
└── shared/                  # api (gigachat, streaming), lib, ui, config
server/index.mjs             # Express-прокси с OAuth, SSE и file upload
```

## 🚀 Запуск

### 1. Установить Node.js 20+ и зависимости

> Нужен **Node.js ≥ 20** — используется нативный флаг `node --env-file=.env`.

```bash
npm install
```

### 2. Получить ключ GigaChat

1. Зайдите на https://developers.sber.ru/portal/products/gigachat-api
2. Создайте проект (физ. лицо — `GIGACHAT_API_PERS`, есть бесплатный лимит)
3. Скопируйте **Authorization Key** (строка `base64(Client ID:Client Secret)`)

### 3. Создать `.env` в корне проекта

```env
GIGACHAT_AUTH_KEY=<вставьте-сюда-Authorization-Key>
GIGACHAT_SCOPE=GIGACHAT_API_PERS
PORT=3001
```

См. `.env.example`.

### 4. Запустить dev-режим

```bash
npm run dev
```

Команда поднимает одновременно:
- Express-прокси на `http://localhost:3001`
- Vite dev-сервер на `http://localhost:5173`

Vite проксирует все `/api/*` запросы на бэкенд, поэтому фронтенд не знает об URL-ах Сбера.

Откройте http://localhost:5173

### Production-сборка

```bash
npm run build
npm run preview
```

Бэкенд (`npm run server`) должен работать параллельно.

## 🔧 Архитектурные заметки

**Почему нужен прокси.** Браузер не может напрямую:
1. Ходить в `ngw.devices.sberbank.ru` за OAuth-токеном (CORS).
2. Использовать сертификаты НУЦ Минцифры, которые требует Сбер.

Прокси решает обе проблемы: кэширует `access_token`, подставляет `Authorization: Bearer …`, и отдаёт SSE-стрим клиенту один-в-один.

**SSE-парсинг.** Fetch-ответ читается `ReadableStream.getReader()`, декодируется `TextDecoder`, разбивается по `\n`. Каждая строка вида `data: {…}` парсится как JSON; `data: [DONE]` завершает стрим. `AbortController` прерывает запрос и уничтожает upstream-стрим на сервере (через `req.on('close')` + `nodeStream.destroy()`).

**Стриминг-апдейты в Redux.** Каждый токен диспатчит `appendToMessage`. RTK + Immer справляются с частотой обновлений; React перерисовывает только активное сообщение.

**Персистентность.** `store.subscribe` + debounce 250 мс → `localStorage.setItem`. Перед сохранением `pending` всегда сбрасывается в `false`, чтобы прерванный стрим не оставил сообщение «висеть» после перезагрузки.

**Multimodal.** Файл загружается через `POST /api/files` (прокси проксирует на `/api/v1/files`). Возвращённый `id` кладётся в `attachments: [id]` у `user`-сообщения. Превью в UI — из `FileReader.readAsDataURL` (не отправляется на сервер).

## 🎛 Hotkeys

| Клавиша | Действие |
| --- | --- |
| `Enter` | Отправить сообщение |
| `Shift+Enter` | Перенос строки |
| `Esc` | Закрыть модалку / выход из редактирования названия |

## 📸 Скриншоты

Добавьте в эту секцию:
- Главный экран с диалогом (Markdown + код)
- Сайдбар с поиском по чатам
- Модалка настроек (temperature, top_p, max_tokens)
- Чат с прикреплённым изображением

## 🧪 Проверка критериев

| Критерий ДЗ | Где реализовано |
| --- | --- |
| Главный экран (messages + input) | `widgets/chat-window/ChatWindow.tsx` |
| Разный дизайн user/assistant | `entities/message/ui/MessageBubble.module.scss` |
| Markdown (заголовки, списки, код, ссылки) | `react-markdown` + `remark-gfm` в `MessageBubble.tsx` |
| Индикация загрузки | `.typing` в `ChatWindow` + мигающий `.caret` в `MessageBubble` |
| Автопрокрутка к последнему | `useEffect` со scrollTop в `ChatWindow.tsx` |
| Копирование в буфер | `features/copy-message/CopyButton.tsx` |
| Стоп-генерация | `AbortController` в `useSendMessage.ts` + кнопка в `MessageInput.tsx` |
| Сайдбар | `widgets/sidebar/Sidebar.tsx` |
| Автоназвание чата по 1-му сообщению | `buildTitleFromText` в `useSendMessage.ts` |
| Переключение без потери данных | Redux-стор + `localStorage` |
| Редактирование / удаление (с подтв.) | `entities/chat/ui/ChatListItem.tsx` + `features/delete-chat/DeleteChatDialog.tsx` |
| Поиск по названию и содержимому | `selectFilteredChats` в `entities/chat/model/selectors.ts` |
| История в localStorage | `app/store/persistence.ts` |
| POST `/chat/completions` | `shared/api/streaming.ts`, `shared/api/gigachat.ts` |
| Контекст `system/user/assistant` | `useSendMessage.ts` (history) |
| `stream: true` + SSE | `streamChatCompletion` в `shared/api/streaming.ts` + прокси в `server/index.mjs` |
| `temperature`, `top_p`, `max_tokens`, `repetition_penalty` | `features/chat-settings/SettingsPanel.tsx` |
| **Multimodal** (+2 балла) | `features/upload-image/ImageAttachButton.tsx` + `POST /api/files` |

## 📄 Лицензия

Учебный проект. Код — под любой совместимой с Anthropic/OpenAI использования лицензией.
