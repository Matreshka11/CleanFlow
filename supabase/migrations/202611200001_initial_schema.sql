-- CleanFlow initial production schema.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  contact_method text not null check (contact_method in ('telegram', 'whatsapp', 'phone')),
  service_title text not null,
  details_summary text not null,
  requested_date text not null,
  requested_time text not null,
  estimated_price integer not null check (estimated_price >= 0),
  status text not null default 'Новая' check (status in ('Новая', 'В работе', 'Подтверждена', 'Выполнена', 'Отменена')),
  comment text check (comment is null or char_length(comment) <= 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id text primary key,
  title text not null,
  short_title text not null,
  description text not null default '',
  base_price integer not null default 0 check (base_price >= 0),
  price_per_sqm integer not null default 0 check (price_per_sqm >= 0),
  price_label text not null default '',
  image_label text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.extras (
  id text primary key,
  label text not null,
  price integer not null default 0 check (price >= 0),
  price_suffix text,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'CleanFlow',
  phone text not null default '+7 (900) 000-00-00',
  work_hours text not null default 'Ежедневно с 08:00 до 22:00',
  hero_title text not null default 'Чистота, которую приятно возвращать домой',
  hero_subtitle text not null default 'Рассчитайте стоимость уборки онлайн за пару минут. Без звонков и долгих ожиданий',
  updated_at timestamptz not null default now()
);

insert into public.services (id, title, short_title, description, base_price, price_per_sqm, price_label, image_label) values
('maintenance', 'Поддерживающая уборка', 'Поддерживающая', 'Регулярный порядок: пыль, полы, кухня, санузел.', 2500, 65, 'от 2 500 ₽', 'Фото: Поддерживающая уборка'),
('general', 'Генеральная уборка', 'Генеральная', 'Глубокая чистка всех поверхностей и труднодоступных мест.', 4500, 130, 'от 4 500 ₽', 'Фото: Генеральная уборка'),
('post_renovation', 'Уборка после ремонта', 'После ремонта', 'Удаление строительной пыли, следов краски и плёнки.', 6000, 180, 'от 6 000 ₽', 'Фото: Уборка после ремонта'),
('windows', 'Мытьё окон', 'Мытьё окон', 'Стёкла, рамы и подоконники без разводов.', 600, 0, 'от 600 ₽ за окно', 'Фото: Мытьё окон')
on conflict (id) do nothing;

insert into public.extras (id, label, price, price_suffix) values
('fridge', 'Холодильник', 600, null),
('oven', 'Духовка', 700, null),
('windows_extra', 'Окна', 600, 'за окно'),
('balcony', 'Балкон', 800, null)
on conflict (id) do nothing;

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.services enable row level security;
alter table public.extras enable row level security;
alter table public.site_settings enable row level security;

create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()));
create policy "Admins can manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins can read orders" on public.orders
for select to authenticated using (public.is_admin());
create policy "Admins can update orders" on public.orders
for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete orders" on public.orders
for delete to authenticated using (public.is_admin());

create policy "Anyone can read active services" on public.services
for select to anon, authenticated using (is_active or public.is_admin());
create policy "Admins can manage services" on public.services
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can read active extras" on public.extras
for select to anon, authenticated using (is_active or public.is_admin());
create policy "Admins can manage extras" on public.extras
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can read site settings" on public.site_settings
for select to anon, authenticated using (true);
create policy "Admins can manage site settings" on public.site_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.services, public.extras, public.site_settings to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant select on public.profiles to authenticated;
grant insert, update, delete on public.services, public.extras, public.site_settings to authenticated;
