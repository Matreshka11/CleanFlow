# CleanFlow

Frontend клининговой компании: React 19, TypeScript, Vite, Tailwind CSS v4.

## Локальный запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Для подключения backend заполните `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` в `.env.local`.

## Backend и публикация

Полная инструкция по настройке Supabase Auth, миграции PostgreSQL, Telegram Edge Function и публикации на Vercel находится в [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

Админ-панель доступна по `/#admin`; вход выполняется через Supabase Auth. Пользователь должен иметь `role = 'admin'` в `public.profiles`.

## Команды

```bash
npm run dev
npm run lint
npm run build
```

Не добавляйте Supabase secret/service-role key или Telegram Bot Token в переменные `VITE_*`, frontend-код или Git.
