import type { FC } from 'react';
import { Logo } from '../components/Logo';
import type { ServiceId, ServiceOption, SiteSettings } from '../types/cleanflow';


interface HomePageProps {
  onOpenCalculator: (preselectedService?: ServiceId) => void;
  services: ServiceOption[];
  settings: SiteSettings;
}

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Выберите услугу',
    text: 'Поддерживающая, генеральная, после ремонта или окна.',
  },
  {
    step: '2',
    title: 'Ответьте на вопросы',
    text: 'Площадь, комнаты и дополнительные пожелания.',
  },
  {
    step: '3',
    title: 'Узнайте стоимость',
    text: 'Предварительная цена считается сразу.',
  },
  {
    step: '4',
    title: 'Получите подтверждение',
    text: 'Исполнитель свяжется с вами удобным способом.',
  },
];

export const HomePage: FC<HomePageProps> = ({
  onOpenCalculator, services, settings,
}) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F9F6] text-[#202923] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F8F9F6]/90 backdrop-blur-md border-b border-transparent">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <Logo companyName={settings.companyName} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#202923]/80">
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-[#238867] transition-colors cursor-pointer"
            >
              Услуги
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-[#238867] transition-colors cursor-pointer"
            >
              Цены
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#238867] transition-colors cursor-pointer"
            >
              Как это работает
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contacts')}
              className="hover:text-[#238867] transition-colors cursor-pointer"
            >
              Контакты
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenCalculator()}
            className="bg-[#238867] hover:bg-[#1D7357] text-white text-[14px] font-medium px-5 py-2.5 rounded-[12px] transition-colors cursor-pointer"
          >
            Рассчитать стоимость
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-8 pb-16 md:pt-12 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] font-bold leading-[1.08] tracking-[-0.02em] text-[#202923]">
                {settings.heroTitle}
              </h1>
              <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.55] text-[#6B756E] max-w-[460px]">
                {settings.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenCalculator()}
                  className="bg-[#238867] hover:bg-[#1D7357] text-white text-[15px] font-medium px-6 py-3.5 rounded-[12px] transition-colors cursor-pointer"
                >
                  Рассчитать стоимость
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('services')}
                  className="bg-white hover:bg-[#F1F4F1] text-[#202923] border border-[#E7ECE7] text-[15px] font-medium px-6 py-3.5 rounded-[12px] transition-colors cursor-pointer"
                >
                  Посмотреть услуги
                </button>
              </div>

              <p className="mt-5 text-[13px] text-[#8A948D]">
                Ответ исполнителя — в течение часа в рабочее время
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="w-full h-[320px] sm:h-[400px] rounded-[24px] bg-[#E4F3EB] flex items-center justify-center p-6 text-center">
                <span className="text-[14px] font-medium text-[#238867]">
                  Фото: светлая чистая квартира
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12 md:py-16">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.01em] text-[#202923]">
            Услуги
          </h2>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service) => (
              <div
                key={service.id}
                onClick={() => onOpenCalculator(service.id)}
                className="bg-white border border-[#E7ECE7] rounded-[20px] p-3.5 flex flex-col justify-between hover:border-[#238867]/60 transition-all cursor-pointer group"
              >
                <div>
                  <div className="h-[140px] rounded-[14px] bg-[#E4F3EB] flex items-center justify-center px-4 text-center">
                    <span className="text-[12px] font-medium text-[#238867]">
                      {service.imageLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 px-1.5 text-[17px] font-semibold text-[#202923] group-hover:text-[#238867] transition-colors">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 px-1.5 text-[13px] leading-[1.45] text-[#6B756E]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-5 px-1.5 pb-1 text-[14px] font-semibold text-[#238867]">
                  {service.id === 'windows' ? `от ${service.basePrice.toLocaleString('ru-RU')} ₽ за окно` : `от ${service.basePrice.toLocaleString('ru-RU')} ₽`}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="max-w-[1180px] mx-auto px-5 sm:px-8 py-12 md:py-16">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.01em] text-[#202923]">
            Как это работает
          </h2>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step}>
                <div className="w-8 h-8 rounded-[8px] bg-[#E4F3EB] text-[#238867] text-[14px] font-bold flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="mt-4 text-[16px] font-semibold text-[#202923]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.5] text-[#6B756E]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contacts" className="border-t border-[#E7ECE7] bg-white mt-12">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo companyName={settings.companyName} />
            <span className="text-[13px] text-[#6B756E]">
              {settings.workHours} • {settings.phone}
            </span>
          </div>

          <span className="text-[13px] text-[#8A948D]">© {new Date().getFullYear()} CleanFlow</span>
        </div>
      </footer>
    </div>
  );
};
