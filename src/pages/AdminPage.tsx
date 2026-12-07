import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Logo } from '../components/Logo';
import type { ExtraOption, OrderRequest, OrderStatus, ServiceOption, SiteSettings } from '../types/cleanflow';

import { formatRub } from '../utils/calculatePrice';

interface AdminPageProps {
  orders: OrderRequest[];
  onUpdateStatus: (id: string, status: OrderStatus) => void | Promise<void>;
  onDeleteOrder: (id: string) => void | Promise<void>;
  onBackToSite: () => void;
  onLogout: () => void;
  services: ServiceOption[];
  extras: ExtraOption[];
  settings: SiteSettings;
  onUpdateServices: (services: ServiceOption[]) => void;
  onUpdateExtras: (extras: ExtraOption[]) => void;
  onUpdateSettings: (settings: SiteSettings) => void;
  onSavePricing: () => Promise<void>;
  onSaveSettings: () => Promise<void>;
}

type AdminTab = 'overview' | 'orders' | 'services' | 'settings';

const STATUS_STYLES: Record<OrderStatus, string> = {
  'Новая': 'bg-[#E4F3EB] text-[#238867]',
  'В работе': 'bg-[#FDF4E3] text-[#B7791F]',
  'Подтверждена': 'bg-[#E6F0FA] text-[#2B6CB0]',
  'Выполнена': 'bg-[#F1F3F1] text-[#6B756E]',
  'Отменена': 'bg-[#FDECEC] text-[#DC6262]',
};

const ALL_STATUSES: OrderStatus[] = [
  'Новая',
  'В работе',
  'Подтверждена',
  'Выполнена',
  'Отменена',
];

export const AdminPage: FC<AdminPageProps> = ({
  orders,
  onUpdateStatus,
  onDeleteOrder,
  onBackToSite,
  onLogout,
  services, extras, settings, onUpdateServices, onUpdateExtras, onUpdateSettings, onSavePricing, onSaveSettings,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRequest | null>(null);
  const now = new Date();
  const isCurrentMonth = (value: string) => { const date = new Date(value); return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth(); };
  const monthlyOrders = orders.filter((order) => isCurrentMonth(order.createdAt));
  const newCount = orders.filter((order) => order.status === 'Новая').length;
  const confirmedCount = orders.filter((order) => order.status === 'Подтверждена' || order.status === 'Выполнена').length;
  const totalRevenue = monthlyOrders.filter((order) => order.status === 'Подтверждена' || order.status === 'Выполнена').reduce((sum, order) => sum + order.estimatedPrice, 0);

  const navItems: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Обзор' },
    { id: 'orders', label: 'Мои заявки' },
    { id: 'services', label: 'Цены и услуги' },
    { id: 'settings', label: 'Настройки сайта' },
  ];

  const showSaved = () => { setSavedNotice(true); window.setTimeout(() => setSavedNotice(false), 2500); };
  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaveError('');
    try { await onSaveSettings(); showSaved(); }
    catch (cause) { setSaveError(cause instanceof Error ? cause.message : 'Не удалось сохранить настройки'); }
  };
  const handleSavePricing = async () => {
    setSaveError('');
    try { await onSavePricing(); showSaved(); }
    catch (cause) { setSaveError(cause instanceof Error ? cause.message : 'Не удалось сохранить цены'); }
  };
  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setSaveError('');
    try { await onUpdateStatus(id, status); }
    catch (cause) { setSaveError(cause instanceof Error ? cause.message : 'Не удалось обновить статус заявки'); }
  };
  const handleDeleteOrder = async (id: string) => {
    if (!window.confirm('Удалить эту заявку?')) return;
    setSaveError('');
    try { await onDeleteOrder(id); }
    catch (cause) { setSaveError(cause instanceof Error ? cause.message : 'Не удалось удалить заявку'); }
  };

  return (
    <div className="min-h-screen bg-[#F8F9F6] text-[#202923] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-[240px] bg-white border-b md:border-b-0 md:border-r border-[#E7ECE7] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-2">
            <Logo onClick={onBackToSite} />
          </div>

          <nav className="mt-6 flex md:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={
                    active
                      ? 'px-3.5 py-2.5 rounded-[10px] bg-[#E4F3EB] text-[#238867] text-[14px] font-semibold text-left whitespace-nowrap cursor-pointer'
                      : 'px-3.5 py-2.5 rounded-[10px] text-[#202923]/80 hover:bg-[#F8F9F6] text-[14px] font-medium text-left whitespace-nowrap cursor-pointer'
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-1">
          <button type="button" onClick={onBackToSite} className="px-3.5 py-2.5 text-left text-[13px] font-medium text-[#6B756E] hover:text-[#238867] cursor-pointer">← Вернуться на сайт</button>
          <button type="button" onClick={onLogout} className="px-3.5 py-2.5 text-left text-[13px] font-semibold text-[#B54747] hover:bg-[#FDECEC] rounded-lg cursor-pointer">Выйти из аккаунта</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-[1140px]">
        {tab === 'overview' && (
          <div>
            <div className="flex items-center justify-between">
              <h1 className="text-[28px] sm:text-[32px] font-bold">Доброе утро!</h1>
              <button
                type="button"
                onClick={onBackToSite}
                className="md:hidden text-[13px] font-medium text-[#238867]"
              >
                На сайт →
              </button>
            </div>

            {/* 4 Metrics */}
            <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E7ECE7] rounded-[18px] p-5">
                <div className="text-[12px] text-[#6B756E]">Новые заявки</div>
                <div className="mt-2 text-[28px] font-bold">{newCount}</div>
              </div>
              <div className="bg-white border border-[#E7ECE7] rounded-[18px] p-5">
                <div className="text-[12px] text-[#6B756E]">Заявок за месяц</div>
                <div className="mt-2 text-[28px] font-bold">{monthlyOrders.length}</div>
              </div>
              <div className="bg-white border border-[#E7ECE7] rounded-[18px] p-5">
                <div className="text-[12px] text-[#6B756E]">Подтверждённые заказы</div>
                <div className="mt-2 text-[28px] font-bold">{confirmedCount}</div>
              </div>
              <div className="bg-white border border-[#E7ECE7] rounded-[18px] p-5">
                <div className="text-[12px] text-[#6B756E]">Выручка за месяц</div>
                <div className="mt-2 text-[28px] font-bold">{formatRub(totalRevenue)}</div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="mt-6 bg-white border border-[#E7ECE7] rounded-[20px] p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[17px] font-bold">Последние заявки</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-[13px] font-medium text-[#238867] hover:underline cursor-pointer"
                >
                  Все заявки
                </button>
              </div>

              <div className="divide-y divide-[#E7ECE7]">
                {orders.slice(0, 6).map((order) => (
                  <div
                    key={order.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[14px]"
                  >
                    <div className="flex items-center gap-4 min-w-[200px]">
                      <span className="text-[#6B756E] font-medium w-14">{order.id}</span>
                      <span className="font-semibold">{order.clientName}</span>
                    </div>

                    <div className="text-[#6B756E] flex-1">{order.detailsSummary}</div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <span className="text-[#6B756E] w-16 text-right">{order.date}</span>
                      <span className="font-bold w-20 text-right">
                        {formatRub(order.estimatedPrice)}
                      </span>
                      <span
                        className={[
                          'px-3 py-1 rounded-full text-[12px] font-semibold w-28 text-center',
                          STATUS_STYLES[order.status],
                        ].join(' ')}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div>
            <h1 className="text-[28px] font-bold">Мои заявки</h1>
            <div className="mt-6 bg-white border border-[#E7ECE7] rounded-[20px] divide-y divide-[#E7ECE7]">
              {orders.length === 0 && <div className="p-8 text-center text-[14px] text-[#6B756E]">Заявок пока нет</div>}
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[13px] font-semibold text-[#6B756E]">{order.id}</span>
                      <span className="text-[16px] font-bold">{order.clientName}</span>
                      <span className="text-[13px] text-[#238867] font-medium">{order.phone}</span>
                    </div>
                    <div className="mt-1 text-[14px] text-[#6B756E]">
                      {order.detailsSummary} • {order.date}, {order.time}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-[12px] text-[#6B756E]">Связь: {order.contactMethod === 'telegram' ? 'Telegram' : order.contactMethod === 'whatsapp' ? 'WhatsApp' : 'Телефон'}</span>
                      <button type="button" onClick={() => setSelectedOrder(order)} className="text-[12px] font-semibold text-[#238867] hover:underline">Подробнее</button>
                      <button type="button" onClick={() => void handleDeleteOrder(order.id)} className="text-[12px] font-semibold text-[#B54747] hover:underline">Удалить</button>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-[16px] font-bold">{formatRub(order.estimatedPrice)}</span>
                    <select
                      value={order.status}
                      onChange={(e) => void handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="px-3 py-2 rounded-[10px] border border-[#E7ECE7] bg-[#F8F9F6] text-[13px] font-medium"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'services' && (
          <div>
            <h1 className="text-[28px] font-bold">Цены и услуги</h1>
            <p className="mt-2 text-[13px] text-[#6B756E]">Изменения применятся к главной странице и калькулятору после сохранения.</p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <div key={service.id} className="bg-white border border-[#E7ECE7] rounded-[18px] p-5">
                  <div className="text-[17px] font-bold">{service.title}</div>
                  <p className="mt-1 text-[13px] text-[#6B756E]">{service.description}</p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <label className="text-[12px] text-[#6B756E]">Базовая цена, ₽
                      <input type="number" min="0" value={service.basePrice} onChange={(event) => onUpdateServices(services.map((item) => item.id === service.id ? { ...item, basePrice: Math.max(0, Number(event.target.value)) } : item))} className="mt-1 w-full rounded-lg border border-[#E7ECE7] px-3 py-2 text-[14px] text-[#202923]" />
                    </label>
                    <label className="text-[12px] text-[#6B756E]">Цена за м², ₽
                      <input type="number" min="0" value={service.pricePerSqm} onChange={(event) => onUpdateServices(services.map((item) => item.id === service.id ? { ...item, pricePerSqm: Math.max(0, Number(event.target.value)) } : item))} className="mt-1 w-full rounded-lg border border-[#E7ECE7] px-3 py-2 text-[14px] text-[#202923]" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <h2 className="mt-8 text-[20px] font-bold">Дополнительные услуги</h2>
            <div className="mt-4 max-w-[620px] rounded-[18px] border border-[#E7ECE7] bg-white divide-y divide-[#E7ECE7]">
              {extras.map((extra) => (
                <label key={extra.id} className="flex items-center justify-between gap-4 p-4 text-[14px]">
                  <span className="font-medium">{extra.label}</span>
                  <span className="flex items-center gap-2 text-[#6B756E]">Цена, ₽
                    <input type="number" min="0" value={extra.price} onChange={(event) => onUpdateExtras(extras.map((item) => item.id === extra.id ? { ...item, price: Math.max(0, Number(event.target.value)) } : item))} className="w-28 rounded-lg border border-[#E7ECE7] px-3 py-2 text-[14px] text-[#202923]" />
                  </span>
                </label>
              ))}
            </div>
            <button type="button" onClick={() => void handleSavePricing()} className="mt-5 rounded-xl bg-[#238867] px-6 py-3 text-[14px] font-semibold text-white hover:bg-[#1D7357]">Сохранить цены</button>
            {savedNotice && <p className="mt-3 text-[13px] font-medium text-[#238867]">Изменения сохранены</p>}
            {saveError && <p role="alert" className="mt-3 text-[13px] text-[#B54747]">{saveError}</p>}
          </div>
        )}

        {tab === 'settings' && (
          <div>
            <h1 className="text-[28px] font-bold">Настройки сайта</h1>

            <form
              onSubmit={handleSaveSettings}
              className="mt-6 bg-white border border-[#E7ECE7] rounded-[20px] p-6 max-w-[560px] space-y-4"
            >
              {([
                ['companyName', 'Название компании'],
                ['phone', 'Контактный телефон'],
                ['workHours', 'Часы работы'],
                ['heroTitle', 'Заголовок главного экрана'],
                ['heroSubtitle', 'Подзаголовок главного экрана'],
              ] as const).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[14px] font-medium mb-2">{label}</label>
                  {key === 'heroSubtitle' ? (
                    <textarea rows={3} value={settings[key]} onChange={(event) => onUpdateSettings({ ...settings, [key]: event.target.value })} className="w-full px-4 py-2.5 rounded-[12px] border border-[#E7ECE7] text-[15px]" />
                  ) : (
                    <input type="text" value={settings[key]} onChange={(event) => onUpdateSettings({ ...settings, [key]: event.target.value })} className="w-full px-4 py-2.5 rounded-[12px] border border-[#E7ECE7] text-[15px]" />
                  )}
                </div>
              ))}

              <button
                type="submit"
                className="px-6 py-3 rounded-[12px] bg-[#238867] hover:bg-[#1D7357] text-white text-[14px] font-medium cursor-pointer"
              >
                Сохранить изменения
              </button>

              {savedNotice && <div className="text-[13px] text-[#238867] font-medium">Настройки сохранены!</div>}
              {saveError && <div role="alert" className="text-[13px] text-[#B54747]">{saveError}</div>}
            </form>
          </div>
        )}
      </main>
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#202923]/40 flex items-center justify-center p-4" role="presentation" onClick={() => setSelectedOrder(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="order-detail-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-[520px] rounded-[20px] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4"><h2 id="order-detail-title" className="text-xl font-bold">Заявка {selectedOrder.id}</h2><button type="button" onClick={() => setSelectedOrder(null)} aria-label="Закрыть" className="text-2xl text-[#6B756E]">×</button></div>
            <dl className="mt-5 space-y-3 text-sm">
              <div><dt className="text-[#6B756E]">Клиент</dt><dd className="font-semibold">{selectedOrder.clientName}</dd></div>
              <div><dt className="text-[#6B756E]">Телефон</dt><dd>{selectedOrder.phone}</dd></div>
              <div><dt className="text-[#6B756E]">Способ связи</dt><dd>{selectedOrder.contactMethod === 'telegram' ? 'Telegram' : selectedOrder.contactMethod === 'whatsapp' ? 'WhatsApp' : 'Телефон'}</dd></div>
              <div><dt className="text-[#6B756E]">Услуга</dt><dd>{selectedOrder.serviceTitle}</dd></div>
              <div><dt className="text-[#6B756E]">Параметры</dt><dd>{selectedOrder.detailsSummary}</dd></div>
              <div><dt className="text-[#6B756E]">Дата и время</dt><dd>{selectedOrder.date}, {selectedOrder.time}</dd></div>
              <div><dt className="text-[#6B756E]">Комментарий</dt><dd>{selectedOrder.comment || 'Не указан'}</dd></div>
              <div><dt className="text-[#6B756E]">Предварительная стоимость</dt><dd className="font-bold text-[#238867]">{formatRub(selectedOrder.estimatedPrice)}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
};