import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getHandLandmarker } from '../lib/handLandmarker';
import {
  analyze,
  CHECK_IDS,
  Stability,
  type Analysis,
  type CheckId,
  type Landmark,
} from '../lib/analyze';
import HandOverlay from '../components/HandOverlay';

type Status = 'idle' | 'starting' | 'running' | 'error';

export default function Practice() {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const stabilityRef = useRef<Stability>(new Stability());
  const lastTsRef = useRef<number>(-1);

  const [status, setStatus] = useState<Status>('idle');
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [mirror, setMirror] = useState(true);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null);

  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    const v = videoRef.current;
    const stream = v?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    if (v) v.srcObject = null;
    setStatus('idle');
    setLandmarks(null);
    setAnalysis(null);
    stabilityRef.current.reset();
  };

  const start = async () => {
    setErrMsg(null);
    setStatus('starting');
    try {
      const landmarker = await getHandLandmarker();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      });
      const v = videoRef.current!;
      v.srcObject = stream;
      await new Promise<void>((res) => {
        v.onloadedmetadata = () => {
          v.play().then(() => res());
        };
      });
      setStatus('running');

      const tick = () => {
        if (!videoRef.current) return;
        const ts = performance.now();
        if (ts !== lastTsRef.current) {
          lastTsRef.current = ts;
          const result = landmarker.detectForVideo(videoRef.current, ts);
          if (result.landmarks?.length) {
            const lm = result.landmarks[0] as Landmark[];
            setLandmarks(lm);
            setAnalysis(analyze(lm, { stability: stabilityRef.current }));
          } else {
            setLandmarks(null);
            setAnalysis(null);
            stabilityRef.current.reset();
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      setErrMsg(e instanceof Error ? e.message : String(e));
      setStatus('error');
    }
  };

  useEffect(() => () => stop(), []);

  const score = analysis?.score ?? null;
  const checks = analysis?.checks ?? [];

  return (
    <section className="mx-auto max-w-6xl px-6 py-14">
      <header className="max-w-2xl">
        <h1 className="display text-4xl md:text-5xl">{t('practice.title')}</h1>
        <p className="mt-3 text-muted">{t('practice.subtitle')}</p>
      </header>

      <div className="mt-10 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <div className="relative rounded-3xl overflow-hidden border border-line bg-black aspect-video">
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full object-cover ${mirror ? 'scale-x-[-1]' : ''}`}
              playsInline
              muted
            />
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 w-full h-full ${mirror ? 'scale-x-[-1]' : ''}`}
            />
            <HandOverlay
              landmarks={landmarks}
              videoRef={videoRef}
              canvasRef={canvasRef}
            />

            {status !== 'running' && (
              <div className="absolute inset-0 bg-paper/95 flex flex-col items-center justify-center text-center px-8">
                {status === 'error' ? (
                  <>
                    <p className="display text-2xl">{t('practice.needCam')}</p>
                    <p className="mt-2 text-sm text-muted max-w-sm">{errMsg}</p>
                  </>
                ) : (
                  <>
                    <p className="display text-2xl">
                      {status === 'starting' ? t('practice.detecting') : t('practice.title')}
                    </p>
                    <p className="mt-3 text-sm text-muted max-w-sm">
                      {t('practice.instructions')}
                    </p>
                  </>
                )}
                {status !== 'starting' && (
                  <button
                    type="button"
                    onClick={start}
                    className="mt-6 px-6 py-3 rounded-full bg-ink text-paper text-sm hover:opacity-90"
                  >
                    {t('practice.enable')}
                  </button>
                )}
              </div>
            )}

            {status === 'running' && !landmarks && (
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-ink/80 text-paper rounded-full text-xs num">
                {t('practice.noHand')}
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-muted">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mirror}
                onChange={(e) => setMirror(e.target.checked)}
                className="accent-ink"
              />
              {t('practice.capture.mirror')}
            </label>
            {status === 'running' && (
              <button
                type="button"
                onClick={stop}
                className="px-3 py-1.5 rounded-full border border-line hover:border-ink"
              >
                ■ {t('practice.stop')}
              </button>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <ScoreCard score={score} label={t('practice.score')} />
          <ChecklistCard
            title={t('practice.feedbackTitle')}
            checks={checks}
            running={status === 'running'}
          />
        </aside>
      </div>
    </section>
  );
}

function ScoreCard({ score, label }: { score: number | null; label: string }) {
  const display = score == null ? '—' : score;
  return (
    <div className="border border-line rounded-3xl bg-white p-6">
      <p className="text-xs text-muted tracking-[0.3em] num">
        {label.toUpperCase()}
      </p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="num display text-6xl">{display}</span>
        <span className="text-muted num">/100</span>
      </div>
      <div className="mt-4 h-1 rounded-full bg-line overflow-hidden">
        <div
          className="h-full bg-ink transition-all duration-300"
          style={{ width: `${score ?? 0}%` }}
        />
      </div>
    </div>
  );
}

function ChecklistCard({
  title,
  checks,
  running,
}: {
  title: string;
  checks: { id: CheckId; ok: boolean }[];
  running: boolean;
}) {
  const { t } = useTranslation();
  const map = new Map(checks.map((c) => [c.id, c]));

  return (
    <div className="border border-line rounded-3xl bg-white p-6">
      <p className="text-xs text-muted tracking-[0.3em] num">
        {title.toUpperCase()}
      </p>
      <ul className="mt-4 space-y-3">
        {CHECK_IDS.map((id) => {
          const c = map.get(id);
          const state: 'ok' | 'warn' | 'pending' = !running || !c
            ? 'pending'
            : c.ok
              ? 'ok'
              : 'warn';
          const label = t(`practice.checks.${id}.label`);
          const msg = t(`practice.checks.${id}.${state === 'warn' ? 'warn' : 'ok'}`);
          return (
            <li key={id} className="flex items-start gap-3">
              <Indicator state={state} />
              <div className="flex-1">
                <div className="text-sm font-medium">{label}</div>
                <div className="text-xs text-muted leading-relaxed mt-0.5">
                  {state === 'pending' ? '—' : msg}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Indicator({ state }: { state: 'ok' | 'warn' | 'pending' }) {
  const cls =
    state === 'ok'
      ? 'bg-good'
      : state === 'warn'
        ? 'bg-warn'
        : 'bg-line';
  return (
    <span
      className={`mt-1.5 inline-block w-2 h-2 rounded-full ${cls}`}
      aria-hidden
    />
  );
}
