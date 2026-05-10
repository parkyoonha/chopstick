type Props = { step: number };

// Five minimal SVG sketches, one per tutorial step. Pure black ink on paper.
export default function StepIllustration({ step }: Props) {
  const stroke = '#0a0a0a';
  const ghost = '#cfcfca';
  const common = {
    fill: 'none',
    stroke,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const ghostStyle = { ...common, stroke: ghost };

  switch (step) {
    case 0:
      return (
        <svg viewBox="0 0 320 320" className="w-full h-full">
          {/* Lower stick across the ring/thumb anchor */}
          <line x1="40" y1="220" x2="290" y2="100" {...common} />
          {/* Hand */}
          <Hand stroke={stroke} />
          {/* highlight ring base + thumb */}
          <circle cx="240" cy="155" r="10" stroke={stroke} fill="#fff" strokeWidth="2" />
          <circle cx="125" cy="200" r="10" stroke={stroke} fill="#fff" strokeWidth="2" />
          <text x="32" y="295" fontSize="11" fill="#6b6b66" letterSpacing="2">ANCHOR</text>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 320 320" className="w-full h-full">
          <line x1="40" y1="220" x2="290" y2="100" {...ghostStyle} />
          <line x1="55" y1="240" x2="305" y2="118" {...common} />
          <Hand stroke={stroke} />
          {/* index/middle pinch */}
          <circle cx="180" cy="130" r="10" stroke={stroke} fill="#fff" strokeWidth="2" />
          <circle cx="160" cy="155" r="10" stroke={stroke} fill="#fff" strokeWidth="2" />
          <circle cx="135" cy="170" r="10" stroke={stroke} fill="#fff" strokeWidth="2" />
          <text x="32" y="295" fontSize="11" fill="#6b6b66" letterSpacing="2">PINCH</text>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 320 320" className="w-full h-full">
          <line x1="60" y1="240" x2="305" y2="118" {...common} />
          <line x1="42" y1="222" x2="290" y2="100" {...common} />
          <line x1="285" y1="103" x2="305" y2="118" stroke={stroke} strokeWidth="1" />
          <text x="245" y="92" fontSize="11" fill="#6b6b66" letterSpacing="2">≈ 1cm</text>
          <Hand stroke={stroke} faded />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 320 320" className="w-full h-full">
          <line x1="42" y1="222" x2="290" y2="100" {...common} />
          {/* arc showing motion */}
          <path d="M55 240 Q70 180 305 118" {...common} />
          <path d="M55 245 Q60 220 305 130" {...ghostStyle} strokeDasharray="3 4" />
          <Hand stroke={stroke} />
          <path d="M170 90 a30 30 0 0 1 -8 24" {...common} markerEnd="url(#arrow)" />
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 Z" fill={stroke} />
            </marker>
          </defs>
        </svg>
      );
    case 4:
    default:
      return (
        <svg viewBox="0 0 320 320" className="w-full h-full">
          <line x1="42" y1="222" x2="290" y2="100" {...common} />
          <line x1="55" y1="240" x2="305" y2="118" {...common} />
          <Hand stroke={stroke} />
          {/* small bean */}
          <ellipse cx="297" cy="109" rx="6" ry="4" fill={stroke} />
          <text x="32" y="295" fontSize="11" fill="#6b6b66" letterSpacing="2">PRACTICE</text>
        </svg>
      );
  }
}

function Hand({ stroke, faded }: { stroke: string; faded?: boolean }) {
  const opacity = faded ? 0.35 : 1;
  return (
    <g
      fill="none"
      stroke={stroke}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    >
      <path d="M70 280 Q50 260 60 235 Q70 215 95 215 L 95 215 Q95 175 115 175 Q135 175 135 215 Q135 145 165 145 Q190 145 190 200 Q190 130 215 130 Q235 130 235 200 Q240 165 255 175 Q265 185 255 220 Q260 260 230 285 Q200 305 150 300 Q100 295 70 280 Z" />
    </g>
  );
}
