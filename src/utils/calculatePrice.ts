import type { CalculatorState, ExtraOption, ServiceOption } from '../types/cleanflow';

import { SERVICES, EXTRAS } from '../data/cleanflowData';

export interface PriceBreakdown {
  baseCost: number;
  selectedExtras: { id: string; label: string; price: number }[];
  petsCharge: number;
  total: number;
  minRange: number;
  maxRange: number;
}

export function calculateCleaningPrice(
  state: CalculatorState,
  services: ServiceOption[] = SERVICES,
  extras: ExtraOption[] = EXTRAS,
): PriceBreakdown {
  const service = services.find((s) => s.id === state.serviceId) || services[1] || SERVICES[1];

  let baseCost: number;

  if (state.serviceId === 'windows') {
    baseCost = Math.max(1, state.windowsCount) * service.basePrice;
  } else {
    const effectiveArea = state.unknownArea ? 50 : Math.max(20, state.area || 54);
    const areaPrice = effectiveArea * service.pricePerSqm;
    baseCost = Math.max(service.basePrice, areaPrice);

    if (state.propertyType === 'house') {
      baseCost = Math.round(baseCost * 1.15);
    }
  }

  const dirtMultiplier =
    state.dirtLevel === 'light' ? 0.9 : state.dirtLevel === 'heavy' ? 1.25 : 1.0;

  baseCost = Math.round((baseCost * dirtMultiplier) / 10) * 10;

  const selectedExtras =
    state.serviceId === 'windows'
      ? []
      : extras.filter((item) => state.extras.includes(item.id)).map((item) => ({
          id: item.id,
          label: item.label,
          price: item.price,
        }));

  const extrasSum = selectedExtras.reduce((acc, item) => acc + item.price, 0);

  const petsCharge =
    state.serviceId !== 'windows' && state.hasPets ? Math.round(baseCost * 0.1) : 0;

  const suppliesCharge = state.supplies === 'client' ? -200 : 0;

  const total = Math.max(600, baseCost + extrasSum + petsCharge + suppliesCharge);

  return {
    baseCost,
    selectedExtras,
    petsCharge,
    total,
    minRange: Math.round((total * 0.95) / 10) * 10,
    maxRange: Math.round((total * 1.1) / 10) * 10,
  };
}

export function formatRub(amount: number): string {
  return `${amount.toLocaleString('ru-RU')} ₽`;
}
