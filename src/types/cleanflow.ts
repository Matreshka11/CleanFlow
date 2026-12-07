export type ServiceId = 'maintenance' | 'general' | 'post_renovation' | 'windows';
export type PropertyType = 'apartment' | 'house';
export type DirtLevel = 'light' | 'medium' | 'heavy';
export type SuppliesOwner = 'cleaner' | 'client';
export type ContactMethod = 'telegram' | 'whatsapp' | 'phone';
export type OrderStatus = 'Новая' | 'В работе' | 'Подтверждена' | 'Выполнена' | 'Отменена';

export interface ServiceOption {
  id: ServiceId;
  title: string;
  shortTitle: string;
  description: string;
  basePrice: number;
  pricePerSqm: number;
  priceLabel: string;
  imageLabel: string;
}

export interface ExtraOption {
  id: string;
  label: string;
  price: number;
  priceSuffix?: string;
}

export interface CalculatorState {
  serviceId: ServiceId;
  propertyType: PropertyType;
  area: number | null;
  unknownArea: boolean;
  rooms: number;
  bathrooms: number;
  windowsCount: number;
  dirtLevel: DirtLevel;
  extras: string[];
  hasPets: boolean;
  supplies: SuppliesOwner;
  date: string;
  time: string;
  name: string;
  phone: string;
  contactMethod: ContactMethod;
  comment: string;
}

export interface OrderPricingInput {
  serviceId: ServiceId;
  propertyType: PropertyType;
  area: number | null;
  unknownArea: boolean;
  windowsCount: number;
  dirtLevel: DirtLevel;
  extras: string[];
  hasPets: boolean;
  supplies: SuppliesOwner;
}

export interface OrderRequest {
  id: string;
  clientName: string;
  phone: string;
  contactMethod: ContactMethod;
  serviceTitle: string;
  detailsSummary: string;
  date: string;
  time: string;
  estimatedPrice: number;
  status: OrderStatus;
  comment?: string;
  createdAt: string;
  pricingInput?: OrderPricingInput;
}

export interface SiteSettings {
  companyName: string;
  phone: string;
  workHours: string;
  heroTitle: string;
  heroSubtitle: string;
}
