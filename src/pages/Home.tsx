import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();
  const bullets = [
    { title: t('home.bullet1'), body: t('home.bullet1d') },
    { title: t('home.bullet2'), body: t('home.bullet2d') },
    { title: t('home.bullet3'), body: t('home.bullet3d') },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid md:grid-cols-12 gap-10 items-end">
        <div className="md:col-span-8 animate-fadeUp">
          <p className="num text-xs tracking-[0.3em] text-muted">
            {t('home.eyebrow')}
          </p>
          <h1 className="display mt-6 text-5xl md:text-7xl leading-[0.95]">
            {t('home.titleA')}
            <br />
            <em className="not-italic">{t('home.titleB')}</em>
          </h1>
          <p className="mt-6 max-w-xl text-muted leading-relaxed">
            {t('home.body')}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/tutorial"
              className="inline-flex items-center px-6 py-3 rounded-full bg-ink text-paper hover:opacity-90 transition"
            >
              {t('home.primary')} →
            </Link>
            <Link
              to="/practice"
              className="inline-flex items-center px-6 py-3 rounded-full border border-line hover:border-ink transition"
            >
              {t('home.secondary')}
            </Link>
          </div>
        </div>
        <div className="md:col-span-4">
          <HandSketch />
        </div>
      </div>

      <div className="mt-24 grid md:grid-cols-3 gap-6">
        {bullets.map((b, i) => (
          <div
            key={b.title}
            className="border border-line rounded-2xl p-6 bg-white"
          >
            <span className="num text-xs text-muted">
              0{i + 1}
            </span>
            <h3 className="display text-2xl mt-4">{b.title}</h3>
            <p className="mt-3 text-sm text-muted leading-relaxed">{b.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HandSketch() {
  return (
    <svg
      viewBox="0 0 200 240"
      className="w-full max-w-[260px] mx-auto"
      aria-hidden="true"
    >
      {/* lower stick */}
      <line
        x1="20"
        y1="200"
        x2="180"
        y2="60"
        stroke="#0a0a0a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* upper stick */}
      <line
        x1="34"
        y1="208"
        x2="190"
        y2="74"
        stroke="#0a0a0a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* hand sketch */}
      <path
        d="M40 200 Q30 170 50 150 Q60 140 70 150 L80 130 Q90 120 100 130 L110 110 Q120 100 130 110 L140 95 Q152 90 158 105 L150 145 Q160 165 150 185 Q138 210 110 215 Q70 220 40 200 Z"
        fill="none"
        stroke="#0a0a0a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
