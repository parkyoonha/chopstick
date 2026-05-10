import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import StepIllustration from '../components/StepIllustration';

export default function Tutorial() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const steps = t('tutorial.steps', { returnObjects: true }) as {
    title: string;
    body: string;
    tip: string;
  }[];
  const [i, setI] = useState(0);
  const total = steps.length;
  const step = steps[i];
  const last = i === total - 1;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <header className="max-w-2xl">
        <p className="num text-xs tracking-[0.3em] text-muted">
          {t('tutorial.step').toUpperCase()} {i + 1} {t('tutorial.of')} {total}
        </p>
        <h1 className="display mt-4 text-4xl md:text-5xl">
          {t('tutorial.title')}
        </h1>
        <p className="mt-3 text-muted">{t('tutorial.subtitle')}</p>
      </header>

      <div className="mt-12 grid md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-6 order-2 md:order-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="display text-3xl">{step.title}</h2>
              <p className="mt-4 text-lg leading-relaxed">{step.body}</p>
              <div className="mt-8 border-l-2 border-ink pl-4 py-1 text-sm text-muted">
                💡 {step.tip}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setI((v) => Math.max(0, v - 1))}
              disabled={i === 0}
              className="px-5 py-2.5 rounded-full border border-line text-sm hover:border-ink disabled:opacity-30 disabled:hover:border-line"
            >
              ← {t('tutorial.prev')}
            </button>
            {last ? (
              <button
                type="button"
                onClick={() => navigate('/practice')}
                className="px-5 py-2.5 rounded-full bg-ink text-paper text-sm hover:opacity-90"
              >
                {t('tutorial.finish')} →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setI((v) => Math.min(total - 1, v + 1))}
                className="px-5 py-2.5 rounded-full bg-ink text-paper text-sm hover:opacity-90"
              >
                {t('tutorial.next')} →
              </button>
            )}
            <div className="ml-auto flex gap-1.5">
              {steps.map((_, k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setI(k)}
                  aria-label={`step ${k + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    k === i ? 'w-8 bg-ink' : 'w-3 bg-line'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-6 order-1 md:order-2">
          <div className="border border-line rounded-3xl bg-white aspect-square flex items-center justify-center p-8">
            <StepIllustration step={i} />
          </div>
        </div>
      </div>
    </section>
  );
}
