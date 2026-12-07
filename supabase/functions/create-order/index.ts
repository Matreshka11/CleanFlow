import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('CLEANFLOW_ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Метод не поддерживается' }, 405);

  try {
    const payload = await request.json();
    const clientName = String(payload.clientName ?? '').trim();
    const phone = String(payload.phone ?? '').trim();
    const contactMethod = String(payload.contactMethod ?? '');
    const serviceTitle = String(payload.serviceTitle ?? '').trim();
    const detailsSummary = String(payload.detailsSummary ?? '').trim();
    const date = String(payload.date ?? 'Ближайшая дата').trim();
    const time = String(payload.time ?? '').trim();
    const pricingInput = payload.pricingInput;
    const comment = payload.comment ? String(payload.comment).trim() : null;

    if (clientName.length < 2 || clientName.length > 100) return json({ error: 'Проверьте имя' }, 400);
    if (phone.replace(/\D/g, '').length < 10 || phone.length > 30) return json({ error: 'Проверьте телефон' }, 400);
    if (!['telegram', 'whatsapp', 'phone'].includes(contactMethod)) return json({ error: 'Некорректный способ связи' }, 400);
    if (!serviceTitle || serviceTitle.length > 150 || !detailsSummary || detailsSummary.length > 500 || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || date.length > 30) return json({ error: 'Не заполнены данные заказа' }, 400);
    if (!pricingInput || !['maintenance', 'general', 'post_renovation', 'windows'].includes(pricingInput.serviceId)) return json({ error: 'Не переданы параметры расчёта' }, 400);
    if (typeof pricingInput.unknownArea !== 'boolean' || typeof pricingInput.hasPets !== 'boolean') return json({ error: 'Некорректные параметры помещения' }, 400);
    if (!['apartment', 'house'].includes(pricingInput.propertyType) || !['light', 'medium', 'heavy'].includes(pricingInput.dirtLevel) || !['cleaner', 'client'].includes(pricingInput.supplies)) return json({ error: 'Некорректные параметры расчёта' }, 400);
    if (!Array.isArray(pricingInput.extras) || pricingInput.extras.length > 20 || !pricingInput.extras.every((item: unknown) => typeof item === 'string')) return json({ error: 'Некорректные дополнительные услуги' }, 400);
    if (!Number.isInteger(Number(pricingInput.windowsCount)) || Number(pricingInput.windowsCount) < 1 || Number(pricingInput.windowsCount) > 100) return json({ error: 'Некорректное количество окон' }, 400);
    if (!pricingInput.unknownArea && (!Number.isFinite(Number(pricingInput.area)) || Number(pricingInput.area) < 15 || Number(pricingInput.area) > 500)) return json({ error: 'Некорректная площадь' }, 400);
    if (comment && comment.length > 2000) return json({ error: 'Комментарий слишком длинный' }, 400);

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) throw new Error('Не настроены серверные переменные Supabase');

    const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const { data: service, error: serviceError } = await adminClient.from('services').select('id, title, base_price, price_per_sqm').eq('id', pricingInput.serviceId).eq('is_active', true).single();
    if (serviceError || !service) return json({ error: 'Выбранная услуга больше недоступна' }, 400);

    const isWindows = pricingInput.serviceId === 'windows';
    let baseCost = isWindows
      ? Math.max(1, Number(pricingInput.windowsCount)) * service.base_price
      : Math.max(service.base_price, (pricingInput.unknownArea ? 50 : Math.max(20, Number(pricingInput.area))) * service.price_per_sqm);
    if (!isWindows && pricingInput.propertyType === 'house') baseCost = Math.round(baseCost * 1.15);
    const dirtMultiplier = pricingInput.dirtLevel === 'light' ? 0.9 : pricingInput.dirtLevel === 'heavy' ? 1.25 : 1;
    baseCost = Math.round((baseCost * dirtMultiplier) / 10) * 10;

    let extrasTotal = 0;
    if (!isWindows && pricingInput.extras.length > 0) {
      const { data: selectedExtras, error: extrasError } = await adminClient.from('extras').select('id, price').in('id', pricingInput.extras).eq('is_active', true);
      if (extrasError || !selectedExtras || selectedExtras.length !== new Set(pricingInput.extras).size) return json({ error: 'Одна из дополнительных услуг больше недоступна' }, 400);
      extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
    }
    const petsCharge = !isWindows && pricingInput.hasPets ? Math.round(baseCost * 0.1) : 0;
    const suppliesCharge = pricingInput.supplies === 'client' ? -200 : 0;
    const estimatedPrice = Math.max(600, baseCost + extrasTotal + petsCharge + suppliesCharge);

    const { data: order, error } = await adminClient.from('orders').insert({
      client_name: clientName,
      phone,
      contact_method: contactMethod,
      service_title: service.title,
      details_summary: detailsSummary,
      requested_date: date,
      requested_time: time,
      estimated_price: estimatedPrice,
      status: 'Новая',
      comment,
    }).select('*').single();
    if (error) throw error;

    const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const chatId = Deno.env.get('TELEGRAM_CHAT_ID');
    if (botToken && chatId) {
      const message = [
        '🧹 Новая заявка CleanFlow',
        `Клиент: ${clientName}`,
        `Телефон: ${phone}`,
        `Связь: ${contactMethod}`,
        `Услуга: ${serviceTitle}`,
        `Параметры: ${detailsSummary}`,
        `Дата и время: ${date}, ${time}`,
        `Предварительная стоимость: ${estimatedPrice.toLocaleString('ru-RU')} ₽`,
        comment ? `Комментарий: ${comment}` : '',
      ].filter(Boolean).join('\n');
      const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: message }),
      });
      if (!telegramResponse.ok) console.error('Telegram notification failed', await telegramResponse.text());
    }

    return json({ order });
  } catch (error) {
    console.error('create-order error', error);
    return json({ error: 'Не удалось отправить заявку. Попробуйте ещё раз позже.' }, 500);
  }
});
