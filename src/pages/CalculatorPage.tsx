import { useState } from 'react';
import type { FC } from 'react';
import { Check } from 'lucide-react';
import { Logo } from '../components/Logo';
import { SERVICES as DEFAULT_SERVICES } from '../data/cleanflowData';
import { OptionBtn, CheckCard } from '../components/CalcUI';
import type { CalculatorState, ExtraOption, OrderRequest, ServiceId, ServiceOption } from '../types/cleanflow';

import { calculateCleaningPrice, formatRub } from '../utils/calculatePrice';

interface CalculatorPageProps {
  initialServiceId?: ServiceId;
  onClose: () => void;
  onSubmitOrder: (order: OrderRequest) => Promise<void>;
  services: ServiceOption[];
  extras: ExtraOption[];
  companyName: string;
}

const STEP_LABELS = ['1 Тип', '2 Помещение', '3 Параметры', '4 Контакты'];
const WIN_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ROOM_NUMS = [1, 2, 3, 4];
const BATH_NUMS = [1, 2, 3];

const getLocalDateISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const CalculatorPage: FC<CalculatorPageProps> = ({
  initialServiceId = 'general',
  onClose,
  onSubmitOrder, services, extras, companyName,
}) => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; date?: string; submit?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState<CalculatorState>({
    serviceId: initialServiceId,
    propertyType: 'apartment',
    area: 54,
    unknownArea: false,
    rooms: 2,
    bathrooms: 1,
    windowsCount: 4,
    dirtLevel: 'medium',
    extras: ['fridge', 'balcony'],
    hasPets: false,
    supplies: 'cleaner',
    date: '',
    time: '10:00',
    name: '',
    phone: '',
    contactMethod: 'telegram',
    comment: '',
  });

  const service = services.find((s) => s.id === form.serviceId) || services[0] || DEFAULT_SERVICES[0];
  const price = calculateCleaningPrice(form, services, extras);
  const servicePriceLabel = service.id === 'windows' ? `от ${service.basePrice.toLocaleString('ru-RU')} ₽ за окно` : `от ${service.basePrice.toLocaleString('ru-RU')} ₽`;
  const isWin = form.serviceId === 'windows';

  const toggleExtra = (id: string) => {
    setForm((p) => ({
      ...p,
      extras: p.extras.includes(id) ? p.extras.filter((x) => x !== id) : [...p.extras, id],
    }));
  };

  const handleNext = async () => {
    if (step < 4) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const nextErr: { name?: string; phone?: string; date?: string } = {};
    if (!form.name.trim()) nextErr.name = 'Укажите, как к вам обращаться';
    if (form.phone.replace(/\D/g, '').length < 10) nextErr.phone = 'Введите корректный номер телефона';
    if (form.date && form.date < getLocalDateISO()) nextErr.date = 'Выберите сегодняшнюю или будущую дату';
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmitOrder({
      id: '№' + Math.floor(1043 + Math.random() * 900),
      clientName: form.name.trim(),
      phone: form.phone.trim(),
      contactMethod: form.contactMethod,
      serviceTitle: service.title,
      detailsSummary: isWin
        ? 'Мытьё окон, ' + form.windowsCount + ' шт.'
        : service.shortTitle + ', ' + (form.unknownArea ? 'площадь уточняется' : (form.area || 54) + ' м²'),
      date: form.date || 'Ближайшая дата',
      time: form.time,
      estimatedPrice: price.total,
      status: 'Новая',
      comment: form.comment.trim() || undefined,
      createdAt: new Date().toISOString(),
      pricingInput: {
        serviceId: form.serviceId, propertyType: form.propertyType, area: form.area,
        unknownArea: form.unknownArea, windowsCount: form.windowsCount, dirtLevel: form.dirtLevel,
        extras: form.extras, hasPets: form.hasPets, supplies: form.supplies,
      },
      });
      setSubmitted(true);
    } catch (cause) {
      setErrors((previous) => ({ ...previous, submit: cause instanceof Error ? cause.message : 'Не удалось отправить заявку' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F8F9F6] flex items-center justify-center px-5">
        <div className="w-full max-w-[480px] bg-white border border-[#E7ECE7] rounded-[24px] p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#E4F3EB] text-[#238867] flex items-center justify-center mx-auto">
            <Check className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="mt-5 text-[24px] font-bold">Заявка успешно отправлена!</h1>
          <p className="mt-2.5 text-[15px] text-[#6B756E]">
            Спасибо! Мы свяжемся с вами для подтверждения деталей и точной стоимости.
          </p>
          <div className="mt-6 bg-[#F8F9F6] rounded-[16px] p-4 text-left text-[14px] space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6B756E]">Услуга</span>
              <span className="font-medium">{service.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B756E]">Предварительная цена</span>
              <span className="font-bold text-[#238867]">≈ {formatRub(price.total)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mt-7 w-full bg-[#238867] hover:bg-[#1D7357] text-white font-medium py-3.5 rounded-[12px] cursor-pointer"
          >
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9F6] text-[#202923] flex flex-col pb-28 md:pb-12">
      <header className="hidden md:block max-w-[1120px] w-full mx-auto px-8 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <Logo companyName={companyName} onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-medium text-[#6B756E] hover:text-[#202923] cursor-pointer"
          >
            Закрыть
          </button>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-3">
          {STEP_LABELS.map((label, idx) => {
            const active = idx + 1 <= step;
            return (
              <div key={label}>
                <div className={active ? 'h-[3px] rounded-full bg-[#238867]' : 'h-[3px] rounded-full bg-[#E7ECE7]'} />
                <div className={idx + 1 === step ? 'mt-2 text-[12px] font-semibold text-[#202923]' : 'mt-2 text-[12px] font-medium text-[#8A948D]'}>
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </header>

      <header className="md:hidden px-5 pt-5 pb-3">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-medium text-[#6B756E]">Шаг {step} из 4</span>
          <button type="button" onClick={onClose} className="text-[14px] font-medium text-[#6B756E]">
            Закрыть
          </button>
        </div>
        <div className="mt-3 h-[3px] w-full bg-[#E7ECE7] rounded-full overflow-hidden">
          <div className="h-full bg-[#238867] transition-all" style={{ width: step * 25 + '%' }} />
        </div>
      </header>

      <main className="max-w-[1120px] w-full mx-auto px-5 md:px-8 mt-4 md:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 md:bg-white md:border md:border-[#E7ECE7] md:rounded-[24px] md:p-9">
          {step === 1 && (
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold">Выберите тип уборки</h1>
              <div className="mt-6 space-y-3.5">
                {services.map((s) => {
                  const sel = form.serviceId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setForm({ ...form, serviceId: s.id })}
                      className={
                        sel
                          ? 'w-full flex items-center justify-between px-5 py-5 rounded-[16px] bg-[#E4F3EB] border-2 border-[#238867] text-left cursor-pointer'
                          : 'w-full flex items-center justify-between px-5 py-5 rounded-[16px] bg-white border border-[#E7ECE7] hover:border-[#238867]/50 text-left cursor-pointer'
                      }
                    >
                      <span className="text-[17px] font-semibold">{s.shortTitle}</span>
                      <span className={sel ? 'text-[15px] font-semibold text-[#238867]' : 'text-[15px] font-semibold text-[#6B756E]'}>
                        {s.priceLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold">
                {isWin ? 'Количество окон' : 'Параметры помещения'}
              </h1>

              {isWin ? (
                <div className="mt-6">
                  <label className="block text-[14px] font-medium mb-3">Сколько окон нужно помыть?</label>
                  <div className="flex flex-wrap gap-2.5">
                    {WIN_NUMS.map((num) => (
                      <OptionBtn
                        key={num}
                        active={form.windowsCount === num}
                        onClick={() => setForm({ ...form, windowsCount: num })}
                        className="px-5 py-3"
                      >
                        {num} шт.
                      </OptionBtn>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  <div>
                    <label className="block text-[14px] font-medium mb-2.5">Тип помещения</label>
                    <div className="grid grid-cols-2 gap-3">
                      <OptionBtn
                        active={form.propertyType === 'apartment'}
                        onClick={() => setForm({ ...form, propertyType: 'apartment' })}
                        className="py-3.5"
                      >
                        Квартира
                      </OptionBtn>
                      <OptionBtn
                        active={form.propertyType === 'house'}
                        onClick={() => setForm({ ...form, propertyType: 'house' })}
                        className="py-3.5"
                      >
                        Дом
                      </OptionBtn>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-medium mb-2.5">Площадь, м²</label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="number"
                        min={15}
                        max={500}
                        disabled={form.unknownArea}
                        value={form.unknownArea ? '' : form.area ?? ''}
                        onChange={(e) => setForm({ ...form, area: e.target.value ? Number(e.target.value) : null })}
                        placeholder="54"
                        className="w-40 px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px] focus:outline-none focus:border-[#238867] disabled:opacity-50"
                      />
                      <OptionBtn
                        active={form.unknownArea}
                        onClick={() => setForm({ ...form, unknownArea: !form.unknownArea })}
                        className="px-4 py-3"
                      >
                        Не знаю
                      </OptionBtn>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-medium mb-2.5">Количество комнат</label>
                    <div className="flex gap-2.5">
                      {ROOM_NUMS.map((r) => (
                        <OptionBtn
                          key={r}
                          active={form.rooms === r}
                          onClick={() => setForm({ ...form, rooms: r })}
                          className="flex-1 py-2.5"
                        >
                          {r === 4 ? '4+' : r}
                        </OptionBtn>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[14px] font-medium mb-2.5">Санузлы</label>
                    <div className="flex gap-2.5">
                      {BATH_NUMS.map((b) => (
                        <OptionBtn
                          key={b}
                          active={form.bathrooms === b}
                          onClick={() => setForm({ ...form, bathrooms: b })}
                          className="flex-1 py-2.5"
                        >
                          {b === 3 ? '3+' : b}
                        </OptionBtn>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold">Дополнительные параметры</h1>

              <div className="mt-6 space-y-6">
                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Степень загрязнения</label>
                  <div className="flex flex-wrap gap-2.5">
                    <OptionBtn active={form.dirtLevel === 'light'} onClick={() => setForm({ ...form, dirtLevel: 'light' })} className="px-5 py-2.5">
                      Лёгкая
                    </OptionBtn>
                    <OptionBtn active={form.dirtLevel === 'medium'} onClick={() => setForm({ ...form, dirtLevel: 'medium' })} className="px-5 py-2.5">
                      Средняя
                    </OptionBtn>
                    <OptionBtn active={form.dirtLevel === 'heavy'} onClick={() => setForm({ ...form, dirtLevel: 'heavy' })} className="px-5 py-2.5">
                      Сильная
                    </OptionBtn>
                  </div>
                </div>

                {!isWin && (
                  <div>
                    <label className="block text-[14px] font-medium mb-2.5">Дополнительные услуги</label>
                    <div className="space-y-2.5">
                      {extras.map((ex) => (
                        <CheckCard
                          key={ex.id}
                          checked={form.extras.includes(ex.id)}
                          onClick={() => toggleExtra(ex.id)}
                          label={ex.label}
                          priceText={'+ ' + ex.price + ' ₽' + (ex.priceSuffix ? ' ' + ex.priceSuffix : '')}
                        />
                      ))}
                      <CheckCard
                        checked={form.hasPets}
                        onClick={() => setForm({ ...form, hasPets: !form.hasPets })}
                        label="Есть домашние животные"
                        priceText="+ 10%"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Моющие средства</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <OptionBtn
                      active={form.supplies === 'cleaner'}
                      onClick={() => setForm({ ...form, supplies: 'cleaner' })}
                      className="px-4 py-3.5 text-left"
                    >
                      Привезёт исполнитель
                    </OptionBtn>
                    <OptionBtn
                      active={form.supplies === 'client'}
                      onClick={() => setForm({ ...form, supplies: 'client' })}
                      className="px-4 py-3.5 text-left"
                    >
                      Мои средства
                    </OptionBtn>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold">Контактные данные</h1>

              <div className="mt-6 space-y-4">
                {errors.submit && <p role="alert" className="rounded-xl bg-[#FDECEC] p-3 text-[13px] text-[#B54747]">{errors.submit}</p>}
                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Желаемая дата</label>
                  <input
                    type="date"
                    min={getLocalDateISO()}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px]"
                  />
                  {errors.date && <p className="mt-1.5 text-[13px] text-[#DC6262]">{errors.date}</p>}
                </div>

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Предпочтительное время</label>
                  <select
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px]"
                  >
                    <option>09:00</option>
                    <option>10:00</option>
                    <option>12:00</option>
                    <option>15:00</option>
                    <option>18:00</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Ваше имя</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      setErrors({ ...errors, name: undefined });
                    }}
                    placeholder="Например, Анна"
                    className={
                      errors.name
                        ? 'w-full px-4 py-3 rounded-[12px] bg-white border border-[#DC6262] text-[15px]'
                        : 'w-full px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px]'
                    }
                  />
                  {errors.name && <p className="mt-1.5 text-[13px] text-[#DC6262]">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Телефон</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
                      const normalized = digits.startsWith('8') ? '7' + digits.slice(1) : digits.startsWith('7') ? digits : '7' + digits;
                      const rest = normalized.slice(1);
                      const formatted = rest.length === 0 ? '+7' : '+7 (' + rest.slice(0, 3) + (rest.length > 3 ? ') ' + rest.slice(3, 6) : '') + (rest.length > 6 ? '-' + rest.slice(6, 8) : '') + (rest.length > 8 ? '-' + rest.slice(8, 10) : '');
                      setForm({ ...form, phone: formatted });
                      setErrors({ ...errors, phone: undefined });
                    }}
                    placeholder="+7 900 000-00-00"
                    className={
                      errors.phone
                        ? 'w-full px-4 py-3 rounded-[12px] bg-white border border-[#DC6262] text-[15px]'
                        : 'w-full px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px]'
                    }
                  />
                  {errors.phone && <p className="mt-1.5 text-[13px] text-[#DC6262]">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Способ связи</label>
                  <div className="flex gap-2.5">
                    <OptionBtn active={form.contactMethod === 'telegram'} onClick={() => setForm({ ...form, contactMethod: 'telegram' })} className="flex-1 py-2.5">
                      Telegram
                    </OptionBtn>
                    <OptionBtn active={form.contactMethod === 'whatsapp'} onClick={() => setForm({ ...form, contactMethod: 'whatsapp' })} className="flex-1 py-2.5">
                      WhatsApp
                    </OptionBtn>
                    <OptionBtn active={form.contactMethod === 'phone'} onClick={() => setForm({ ...form, contactMethod: 'phone' })} className="flex-1 py-2.5">
                      Звонок
                    </OptionBtn>
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-medium mb-2.5">Комментарий</label>
                  <textarea
                    rows={3}
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    placeholder="Код домофона, особые пожелания..."
                    className="w-full px-4 py-3 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Кнопки навигации (десктоп) */}
          <div className="hidden md:flex items-center justify-between mt-8">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : onClose())}
              className="px-6 py-3 rounded-[12px] bg-white border border-[#E7ECE7] hover:bg-[#F8F9F6] text-[14px] font-medium cursor-pointer"
            >
              Назад
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleNext()}
              className="px-6 py-3 rounded-[12px] bg-[#238867] hover:bg-[#1D7357] text-white text-[14px] font-medium cursor-pointer"
            >
              {step === 4 ? (isSubmitting ? 'Отправляем…' : 'Отправить заявку') : 'Далее'}
            </button>
          </div>
        </div>

        {/* Сайдбар с итогами */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#E7ECE7] rounded-[20px] p-5 md:p-6">
            <h2 className="text-[16px] font-semibold mb-4">Ваш заказ</h2>
            <div className="space-y-2 text-[14px]">
              <div className="flex justify-between gap-3">
                <span className="text-[#6B756E]">Услуга</span>
                <span className="font-medium text-right">{service.title}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6B756E]">Параметры</span>
                <span className="font-medium text-right">
                  {isWin
                    ? 'Количество окон'
                    : (form.propertyType === 'apartment' ? 'Квартира' : 'Дом') +
                      ', ' + form.rooms + ' комн., ' + form.bathrooms + ' санузел'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#6B756E]">{isWin ? 'Окон' : 'Площадь'}</span>
                <span className="font-medium text-right">
                  {isWin ? form.windowsCount + ' шт.' : form.unknownArea ? '—' : (form.area || 54) + ' м²'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#E7ECE7] space-y-2 text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#6B756E]">Базовая стоимость</span>
                <span className="font-medium">{formatRub(price.baseCost)}</span>
              </div>

              {price.selectedExtras.map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span className="text-[#6B756E]">{item.label}</span>
                  <span className="font-medium">{formatRub(item.price)}</span>
                </div>
              ))}

              {price.petsCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#6B756E]">Домашние животные</span>
                  <span className="font-medium">{formatRub(price.petsCharge)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E7ECE7] flex justify-between items-baseline">
              <span className="text-[15px] font-semibold">Итого</span>
              <span className="text-[22px] font-bold text-[#238867]">≈ {formatRub(price.total)}</span>
            </div>

            <p className="mt-3 text-[12px] text-[#8A948D]">
              Предварительная цена. Точную стоимость подтвердит исполнитель.
            </p>
          </div>
        </aside>
      </main>

      {/* Мобильный фикс-бар */}
      <div className="fixed md:hidden bottom-0 left-0 right-0 bg-white border-t border-[#E7ECE7] px-5 py-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] text-[#6B756E]">Предварительно</span>
          <span className="text-[18px] font-bold text-[#238867]">
            {step === 1 ? servicePriceLabel : '≈ ' + formatRub(price.total)}
          </span>
        </div>
        <div className="flex gap-2.5">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-5 py-3.5 rounded-[12px] bg-white border border-[#E7ECE7] text-[15px] font-medium"
            >
              Назад
            </button>
          )}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleNext()}
            className="flex-1 px-5 py-3.5 rounded-[12px] bg-[#238867] text-white text-[15px] font-medium"
          >
            {step === 4 ? 'Отправить заявку' : 'Далее'}
          </button>
        </div>
      </div>
    </div>
  );
};