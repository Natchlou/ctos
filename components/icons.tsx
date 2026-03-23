import { EuroIcon } from "lucide-react";

function CoinIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
      <defs>
        <linearGradient id="strokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#00ff88" />
          <stop offset="100%" stopColor="#007a3d" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <polygon
        points="50,8 92,50 50,92 8,50"
        fill="none"
        stroke="url(#strokeGradient)"
        strokeWidth="20"
        strokeLinejoin="round"
        filter="url(#glow)"
      />
    </svg>
  );
}

function MoneyIcon() {
  return <EuroIcon />
}

export { CoinIcon, MoneyIcon };