import type { ServiceOption, ExtraOption } from '../types/cleanflow';


export const SERVICES: ServiceOption[] = [
  {
    id: 'maintenance',
    title: 'Поддерживающая уборка',
    shortTitle: 'Поддерживающая',
    description: 'Регулярный порядок: пыль, полы, кухня, санузел.',
    basePrice: 2500,
    pricePerSqm: 65,
    priceLabel: 'от 2 500 ₽',
    imageLabel: 'Фото: Поддерживающая уборка',
  },
  {
    id: 'general',
    title: 'Генеральная уборка',
    shortTitle: 'Генеральная',
    description: 'Глубокая чистка всех поверхностей и труднодоступных мест.',
    basePrice: 4500,
    pricePerSqm: 130,
    priceLabel: 'от 4 500 ₽',
    imageLabel: 'Фото: Генеральная уборка',
  },
  {
    id: 'post_renovation',
    title: 'Уборка после ремонта',
    shortTitle: 'После ремонта',
    description: 'Удаление строительной пыли, следов краски и плёнки.',
    basePrice: 6000,
    pricePerSqm: 180,
    priceLabel: 'от 6 000 ₽',
    imageLabel: 'Фото: Уборка после ремонта',
  },
  {
    id: 'windows',
    title: 'Мытьё окон',
    shortTitle: 'Мытьё окон',
    description: 'Стёкла, рамы и подоконники без разводов.',
    basePrice: 600,
    pricePerSqm: 0,
    priceLabel: 'от 600 ₽ за окно',
    imageLabel: 'Фото: Мытьё окон',
  },
];

export const EXTRAS: ExtraOption[] = [
  { id: 'fridge', label: 'Холодильник', price: 600 },
  { id: 'oven', label: 'Духовка', price: 700 },
  { id: 'windows_extra', label: 'Окна', price: 600, priceSuffix: 'за окно' },
  { id: 'balcony', label: 'Балкон', price: 800 },
];

export const DEFAULT_SITE_SETTINGS = {
  companyName: 'CleanFlow',
  phone: '+7 (900) 000-00-00',
  workHours: 'Ежедневно с 08:00 до 22:00',
  heroTitle: 'Чистота, которую приятно возвращать домой',
  heroSubtitle: 'Рассчитайте стоимость уборки онлайн за пару минут. Без звонков и долгих ожиданий',
};
