import type { ExtraOption, ServiceOption, SiteSettings } from '../../types/cleanflow';
import { supabase } from '../../lib/supabase';

export async function fetchPublicConfig(): Promise<{ services: ServiceOption[]; extras: ExtraOption[]; settings: SiteSettings } | null> {
  if (!supabase) return null;
  const [servicesResult, extrasResult, settingsResult] = await Promise.all([
    supabase.from('services').select('*').eq('is_active', true).order('id'),
    supabase.from('extras').select('*').eq('is_active', true).order('id'),
    supabase.from('site_settings').select('*').eq('id', 1).single(),
  ]);
  if (servicesResult.error) throw servicesResult.error;
  if (extrasResult.error) throw extrasResult.error;
  if (settingsResult.error) throw settingsResult.error;
  return {
    services: servicesResult.data.map((row) => ({
      id: row.id as ServiceOption['id'], title: row.title, shortTitle: row.short_title,
      description: row.description, basePrice: row.base_price, pricePerSqm: row.price_per_sqm,
      priceLabel: row.price_label, imageLabel: row.image_label,
    })),
    extras: extrasResult.data.map((row) => ({ id: row.id, label: row.label, price: row.price, priceSuffix: row.price_suffix ?? undefined })),
    settings: {
      companyName: settingsResult.data.company_name,
      phone: settingsResult.data.phone,
      workHours: settingsResult.data.work_hours,
      heroTitle: settingsResult.data.hero_title,
      heroSubtitle: settingsResult.data.hero_subtitle,
    },
  };
}

export async function persistServices(services: ServiceOption[]): Promise<void> {
  if (!supabase) return;
  const rows = services.map((service) => ({
    id: service.id, title: service.title, short_title: service.shortTitle, description: service.description,
    base_price: service.basePrice, price_per_sqm: service.pricePerSqm, price_label: service.priceLabel,
    image_label: service.imageLabel, is_active: true,
  }));
  const { error } = await supabase.from('services').upsert(rows);
  if (error) throw error;
}

export async function persistExtras(extras: ExtraOption[]): Promise<void> {
  if (!supabase) return;
  const rows = extras.map((extra) => ({ id: extra.id, label: extra.label, price: extra.price, price_suffix: extra.priceSuffix ?? null, is_active: true }));
  const { error } = await supabase.from('extras').upsert(rows);
  if (error) throw error;
}

export async function persistSiteSettings(settings: SiteSettings): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('site_settings').upsert({
    id: 1,
    company_name: settings.companyName,
    phone: settings.phone,
    work_hours: settings.workHours,
    hero_title: settings.heroTitle,
    hero_subtitle: settings.heroSubtitle,
  });
  if (error) throw error;
}
