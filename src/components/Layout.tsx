import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function LanguageToggle() {
  const { i18n } = useTranslation();
  const isKo = i18n.language?.startsWith('ko');
  const set = (l: 'ko' | 'en') => i18n.changeLanguage(l);
  return (
    <div className="flex items-center gap-1 text-xs num">
      <button
        type="button"
        onClick={() => set('ko')}
        className={`px-2 py-1 rounded-full border ${isKo ? 'bg-ink text-paper border-ink' : 'border-line text-muted hover:text-ink'}`}
      >
        KO
      </button>
      <button
        type="button"
        onClick={() => set('en')}
        className={`px-2 py-1 rounded-full border ${!isKo ? 'bg-ink text-paper border-ink' : 'border-line text-muted hover:text-ink'}`}
      >
        EN
      </button>
    </div>
  );
}

export default function Layout() {
  const { t } = useTranslation();
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm tracking-wide hover:text-ink transition-colors ${
      isActive ? 'text-ink' : 'text-muted'
    }`;

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <Logo />
            <span className="display text-lg">{t('brand.name')}</span>
          </Link>
          <nav className="flex items-center gap-6">
            <NavLink to="/" end className={linkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/tutorial" className={linkClass}>
              {t('nav.tutorial')}
            </NavLink>
            <NavLink to="/practice" className={linkClass}>
              {t('nav.practice')}
            </NavLink>
            <LanguageToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line mt-16">
        <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-muted flex justify-between">
          <span>{t('footer')}</span>
          <span className="num">© {new Date().getFullYear()} Chopstick Duty</span>
        </div>
      </footer>
    </div>
  );
}

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <line
        x1="4"
        y1="24"
        x2="24"
        y2="4"
        stroke="#0a0a0a"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="24"
        x2="22"
        y2="9"
        stroke="#0a0a0a"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
