import { useId } from "react";

interface LogoProps {
  /** Altura do símbolo em px */
  size?: number;
  /** Mostra o nome "FinanceFlow" ao lado do símbolo */
  withWordmark?: boolean;
  /** Anima o desenho dos traços (abertura do app) */
  animated?: boolean;
  className?: string;
}

/**
 * Símbolo do FinanceFlow: duas letras "f" ligadas por um único traço (o fluxo).
 * Mesmo desenho de public/logo.svg; os ids dos gradientes são únicos por instância.
 */
export function Logo({ size = 32, withWordmark = false, animated = false, className = "" }: LogoProps) {
  const id = useId().replace(/:/g, "");
  const symbol = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 600 600"
      className={animated ? "ff-logo-draw" : undefined}
      role={withWordmark ? undefined : "img"}
      aria-label={withWordmark ? undefined : "FinanceFlow"}
      aria-hidden={withWordmark ? true : undefined}
    >
      <defs>
        <linearGradient id={`s-${id}`} x1="0" y1="258" x2="0" y2="712" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1ADCD5" />
          <stop offset="1" stopColor="#0894A1" />
        </linearGradient>
        <linearGradient id={`b-${id}`} x1="513" y1="0" x2="1022" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3CA6FF" />
          <stop offset=".5" stopColor="#5B6BF5" />
          <stop offset="1" stopColor="#8B55F7" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round" transform="translate(-472 -185)">
        <path
          d="M653 671V382a85 85 0 0 1 85-85h47"
          stroke={`url(#s-${id})`}
          strokeWidth="82"
          pathLength={1}
        />
        <path
          d="M856 671V382a85 85 0 0 1 85-85h49"
          stroke={`url(#s-${id})`}
          strokeWidth="82"
          pathLength={1}
        />
        <path d="M553 476H982" stroke={`url(#b-${id})`} strokeWidth="80" pathLength={1} />
      </g>
    </svg>
  );

  if (!withWordmark) return <span className={`inline-flex ${className}`}>{symbol}</span>;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="FinanceFlow" role="img">
      {symbol}
      <span className="ff-wordmark" style={{ fontSize: size * 0.62 }}>
        FinanceFlow
      </span>
    </span>
  );
}
