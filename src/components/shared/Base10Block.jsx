import { useId } from 'react';

export default function Base10Block({ type, size = 50, crossedOut = false, onClick = null }) {
  const uid = useId();
  const opacityVal = crossedOut ? 0.35 : 1;

  const renderSVG = () => {
    switch (type) {
      case 'hundreds':
        // 10x10 3D-styled blue grid flat
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            style={{
              display: 'block',
              opacity: opacityVal,
              cursor: onClick ? 'pointer' : 'default',
              filter: crossedOut ? 'none' : 'drop-shadow(0 3px 6px rgba(30, 136, 229, 0.35))',
            }}
            onClick={onClick}
          >
            <defs>
              <linearGradient id={`hGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="55%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="96" height="96" rx="8" fill={`url(#hGrad-${uid})`} stroke="#93c5fd" strokeWidth="2.5" />
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={i}>
                <line x1={(i + 1) * 10} y1="3" x2={(i + 1) * 10} y2="97" stroke="rgba(15, 23, 42, 0.35)" strokeWidth="1.2" />
                <line x1="3" y1={(i + 1) * 10} x2="97" y2={(i + 1) * 10} stroke="rgba(15, 23, 42, 0.35)" strokeWidth="1.2" />
              </g>
            ))}
            {crossedOut && (
              <path d="M 8 8 L 92 92 M 92 8 L 8 92" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
            )}
          </svg>
        );
      case 'tens':
        // 1x10 3D-styled orange vertical rod
        return (
          <svg
            width={size * 0.32}
            height={size}
            viewBox="0 0 24 100"
            style={{
              display: 'block',
              opacity: opacityVal,
              cursor: onClick ? 'pointer' : 'default',
              filter: crossedOut ? 'none' : 'drop-shadow(0 3px 6px rgba(249, 115, 22, 0.35))',
            }}
            onClick={onClick}
          >
            <defs>
              <linearGradient id={`tGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fdba74" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#c2410c" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="20" height="96" rx="5" fill={`url(#tGrad-${uid})`} stroke="#fed7aa" strokeWidth="2" />
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1="3" y1={(i + 1) * 10} x2="21" y2={(i + 1) * 10} stroke="rgba(124, 45, 18, 0.45)" strokeWidth="1.5" />
            ))}
            {crossedOut && (
              <path d="M 2 6 L 22 94 M 22 6 L 2 94" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
            )}
          </svg>
        );
      case 'ones':
      default:
        // 1x1 3D-styled green cube
        return (
          <svg
            width={size * 0.42}
            height={size * 0.42}
            viewBox="0 0 28 28"
            style={{
              display: 'block',
              opacity: opacityVal,
              cursor: onClick ? 'pointer' : 'default',
              filter: crossedOut ? 'none' : 'drop-shadow(0 2px 5px rgba(34, 197, 94, 0.35))',
            }}
            onClick={onClick}
          >
            <defs>
              <linearGradient id={`oGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#86efac" />
                <stop offset="50%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="24" height="24" rx="5" fill={`url(#oGrad-${uid})`} stroke="#bbf7d0" strokeWidth="2" />
            {crossedOut && (
              <path d="M 4 4 L 24 24 M 24 4 L 4 24" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            )}
          </svg>
        );
    }
  };

  return (
    <div
      className={`base10-block base10-block--${type}`}
      title={onClick ? (crossedOut ? 'Click to uncross' : 'Click to cross out') : undefined}
      style={{
        display: 'inline-block',
        padding: '2px',
        transition: 'transform 0.15s ease, opacity 0.15s ease',
        transform: crossedOut ? 'scale(0.92)' : 'scale(1)',
      }}
    >
      {renderSVG()}
    </div>
  );
}
