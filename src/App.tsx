import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { HomePage } from './pages/HomePage';
import { CalculatorPage } from './pages/CalculatorPage';
import { AdminPage } from './pages/AdminPage';
import type { ExtraOption, OrderRequest, OrderStatus, ServiceId, ServiceOption, SiteSettings } from './types/cleanflow';
import { DEFAULT_SITE_SETTINGS, EXTRAS, SERVICES } from './data/cleanflowData';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { createOrder, deleteOrder, fetchOrders, updateOrderStatus } from './features/orders/orderRepository';
import { fetchPublicConfig, persistExtras, persistServices, persistSiteSettings } from './features/settings/configRepository';

const STORAGE_KEY = 'cleanflow_orders_v2';
const SERVICES_KEY = 'cleanflow_services_v1';
const EXTRAS_KEY = 'cleanflow_extras_v1';
const SETTINGS_KEY = 'cleanflow_settings_v1';

function readStored<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

type AdminAuthState = 'checking' | 'signed-out' | 'signed-in' | 'forbidden';

function AdminLogin({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin(email.trim(), password);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось выполнить вход');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F9F6] flex items-center justify-center px-5 text-[#202923]">
      <form onSubmit={submit} className="w-full max-w-[420px] bg-white border border-[#E7ECE7] rounded-[24px] p-7 sm:p-9 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-[#E4F3EB] text-[#238867] flex items-center justify-center text-xl">✦</div>
        <h1 className="mt-5 text-[26px] font-bold">Вход в CleanFlow</h1>
        <p className="mt-2 text-[14px] text-[#6B756E]">Войдите с учётной записью администратора.</p>
        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-xl bg-[#FFF7E8] p-3 text-[13px] text-[#8A5B12]">
            Supabase пока не настроен. Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY в .env.local.
          </p>
        )}
        <label className="block mt-6 text-[13px] font-medium">Электронная почта</label>
        <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[#E7ECE7] px-4 py-3 outline-none focus:border-[#238867]" />
        <label className="block mt-4 text-[13px] font-medium">Пароль</label>
        <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-[#E7ECE7] px-4 py-3 outline-none focus:border-[#238867]" />
        {error && <p role="alert" className="mt-3 text-[13px] text-[#DC6262]">{error}</p>}
        <button disabled={!isSupabaseConfigured || loading} className="mt-6 w-full rounded-xl bg-[#238867] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#1D7357] disabled:opacity-50">
          {loading ? 'Входим…' : 'Войти'}
        </button>
        <a href="#home" className="mt-5 block text-center text-[13px] text-[#6B756E] hover:text-[#238867]">Вернуться на сайт</a>
      </form>
    </main>
  );
}

export function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(window.location.hash === '#admin');
  const [screen, setScreen] = useState<'home' | 'calculator'>(window.location.hash === '#calculator' ? 'calculator' : 'home');
  const [selectedService, setSelectedService] = useState<ServiceId>('general');
  const [services, setServices] = useState<ServiceOption[]>(() => readStored(SERVICES_KEY, SERVICES));
  const [extras, setExtras] = useState<ExtraOption[]>(() => readStored(EXTRAS_KEY, EXTRAS));
  const [settings, setSettings] = useState<SiteSettings>(() => readStored(SETTINGS_KEY, DEFAULT_SITE_SETTINGS));
  const [orders, setOrders] = useState<OrderRequest[]>(() => {
    if (isSupabaseConfigured) return [];
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as OrderRequest[]; }
    catch { return []; }
  });
  const [authState, setAuthState] = useState<AdminAuthState>(isSupabaseConfigured ? 'checking' : 'signed-out');
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    const syncHash = () => {
      setIsAdminRoute(window.location.hash === '#admin');
      setScreen(window.location.hash === '#calculator' ? 'calculator' : 'home');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const verifyAdmin = useCallback(async () => {
    if (!supabase) { setAuthState('signed-out'); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { setAuthState('signed-out'); return; }
    const { data: profile, error } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
    if (error) {
      setAuthMessage('Не удалось проверить права доступа. Попробуйте обновить страницу.');
      setAuthState('signed-out');
      return;
    }
    if (profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setAuthState('forbidden');
      return;
    }
    setAuthState('signed-in');
    try { setOrders(await fetchOrders()); }
    catch (cause) { setAuthMessage(cause instanceof Error ? cause.message : 'Не удалось загрузить заявки'); }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    void Promise.resolve().then(verifyAdmin);
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void Promise.resolve().then(verifyAdmin);
    });
    return () => listener.subscription.unsubscribe();
  }, [verifyAdmin]);

  useEffect(() => {
    if (!supabase) return;
    void fetchPublicConfig().then((config) => {
      if (!config) return;
      setServices(config.services);
      setExtras(config.extras);
      setSettings(config.settings);
    }).catch((cause: unknown) => {
      setAuthMessage(cause instanceof Error ? cause.message : 'Не удалось загрузить настройки сайта');
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
        localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
        localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras));
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch { /* storage may be unavailable */ }
    }
  }, [orders, services, extras, settings]);

  const handleLogin = async (email: string, password: string) => {
    if (!supabase) throw new Error('Сначала настройте подключение к Supabase.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Неверная почта или пароль.');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Не удалось подтвердить пользователя.');
    const { data: profile, error: profileError } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profileError || profile?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('У этой учётной записи нет прав администратора.');
    }
    setAuthState('signed-in');
    setOrders(await fetchOrders());
    window.location.hash = 'admin';
  };

  const handleLogout = async () => {
    await supabase?.auth.signOut();
    setAuthState('signed-out');
    window.location.hash = 'home';
  };

  const handleAddOrder = async (newOrder: OrderRequest) => {
    if (isSupabaseConfigured) {
      const saved = await createOrder(newOrder);
      setOrders((previous) => [saved, ...previous]);
    } else {
      setOrders((previous) => [newOrder, ...previous]);
    }
  };

  const handleUpdateStatus = async (id: string, status: OrderStatus) => {
    if (isSupabaseConfigured) await updateOrderStatus(id, status);
    setOrders((previous) => previous.map((item) => item.id === id ? { ...item, status } : item));
  };

  const handleDeleteOrder = async (id: string) => {
    if (isSupabaseConfigured) await deleteOrder(id);
    setOrders((previous) => previous.filter((item) => item.id !== id));
  };

  const handleSavePricing = async () => {
    if (isSupabaseConfigured) await Promise.all([persistServices(services), persistExtras(extras)]);
  };

  const handleSaveSettings = async () => {
    if (isSupabaseConfigured) await persistSiteSettings(settings);
  };

  if (isAdminRoute) {
    if (authState === 'checking') return <div className="min-h-screen bg-[#F8F9F6] flex items-center justify-center text-[#6B756E]">Проверяем доступ…</div>;
    if (authState === 'signed-out' || authState === 'forbidden') {
      return <AdminLogin onLogin={handleLogin} />;
    }
    return <AdminPage orders={orders} onUpdateStatus={handleUpdateStatus} onDeleteOrder={handleDeleteOrder} onBackToSite={() => { window.location.hash = 'home'; }} onLogout={handleLogout} services={services} extras={extras} settings={settings} onUpdateServices={setServices} onUpdateExtras={setExtras} onUpdateSettings={setSettings} onSavePricing={handleSavePricing} onSaveSettings={handleSaveSettings} />;
  }


  return (
    <>
      {authMessage && <div role="status" className="fixed bottom-4 right-4 z-50 rounded-xl bg-white border border-[#E7ECE7] p-3 text-sm">{authMessage}</div>}
      {screen === 'calculator' ? (
        <CalculatorPage initialServiceId={selectedService} onClose={() => { window.location.hash = 'home'; setScreen('home'); }} onSubmitOrder={handleAddOrder} services={services} extras={extras} companyName={settings.companyName} />
      ) : (
        <HomePage onOpenCalculator={(serviceId) => { if (serviceId) setSelectedService(serviceId); window.location.hash = 'calculator'; setScreen('calculator'); }} services={services} settings={settings} />
      )}
    </>
  );
}

export default App;
