# CleanFlow — подготовка к запуску

## Выбранный стек

- React + TypeScript + Vite + Tailwind CSS v4
- Supabase: PostgreSQL, Auth, Edge Functions
- Vercel: статический frontend-хостинг
- Telegram Bot: уведомления о новых заявках
- Онлайн-оплата: не включена в первую версию

## 1. Установка зависимостей

```bash
npm install
```

## 2. Настройка Supabase

1. Создайте проект в Supabase Dashboard.
2. Скопируйте Project URL и Publishable key из раздела Connect.
3. Скопируйте `.env.example` в `.env.local` и заполните `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. В SQL Editor выполните файл `supabase/migrations/202611200001_initial_schema.sql`.
5. В Authentication → Settings отключите публичную регистрацию пользователей (Disable sign-ups).
6. Создайте пользователя администратора вручную в Authentication → Users.
7. Скопируйте UUID созданного пользователя из Authentication → Users и выполните:

```sql
insert into public.profiles (id, role)
values ('UUID_АДМИНИСТРАТОРА', 'admin')
on conflict (id) do update set role = 'admin';
```

8. Проверьте, что RLS включён на всех таблицах и что администратор имеет роль `admin`.

## 3. Telegram уведомления

1. Создайте бота через `@BotFather` и получите токен.
2. Напишите боту `/start`.
3. Узнайте chat ID через надёжный способ получения updates Telegram Bot API.
4. Установите Supabase CLI, выполните `supabase login` и `supabase link --project-ref YOUR_PROJECT_REF`.
5. Установите секреты:

```bash
supabase secrets set TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=... CLEANFLOW_ALLOWED_ORIGIN=https://ваш-домен.ru
```

6. Разверните функцию:

```bash
supabase functions deploy create-order
```

Токен Telegram хранится только в Edge Function secrets. Его нельзя добавлять в `VITE_*`, frontend-код или Git.

## 4. Локальный запуск

```bash
npm run dev
```

Админ-панель открывается по `/#admin`. Вход выполняется через Supabase Auth. Пользователь без записи `profiles.role = 'admin'` не получает доступ к админ-панели.

## 5. Vercel

1. Загрузите репозиторий в GitHub.
2. Импортируйте репозиторий в Vercel.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Добавьте `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` в Environment Variables для Production, Preview и Development по необходимости.
6. Выполните Deploy.
7. В Supabase Auth → URL Configuration добавьте production URL в Site URL и Redirect URLs.

`vercel.json` уже содержит SPA rewrite для маршрутов приложения. После добавления зависимости `@supabase/supabase-js` выполните `npm install` и закоммитьте обновлённый `package-lock.json`.

## Важные ограничения текущего этапа

- Эта версия закладывает схему БД, Auth gate, RLS, репозиторий заявок и Telegram Edge Function.
- Услуги, дополнительные опции и настройки сайта уже читаются и сохраняются через Supabase; без переменных окружения используется локальный режим разработки.
- Требуется добавить серверную защиту от спама/rate limiting и CAPTCHA либо аналогичный механизм.
- Edge Function повторно рассчитывает стоимость по актуальным тарифам из БД, а не доверяет сумме из браузера.
- Нужно проверить юридические требования к персональным данным в странах фактической работы компании и аудитории.
- Не публикуйте сайт, пока миграция и Edge Function не развернуты, администратор не создан, а RLS не проверен отдельными тестами.
