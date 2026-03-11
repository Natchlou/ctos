import { T, font } from "./tokens";

interface WDLBadgeProps {
  label: string;
  variant?: "primary" | "success" | "danger" | "info" | "legend" | "muted";
  icon?: string;
}

export const WDLBadge = ({ label, variant = "primary", icon }: WDLBadgeProps) => {
  const colors: Record<string, string> = { 
    primary: T.orange, success: T.green, danger: T.alert, 
    info: T.blue, legend: T.gold, muted: T.muted 
  };
  const c = colors[variant] ?? T.orange;
  return (
    <span style={{ 
      display: "inline-flex", alignItems: "center", gap: 6, background: `${c}15`, color: c,
      border: `1px solid ${c}44`, padding: "5px 12px", fontFamily: font.display, fontWeight: 700,
      fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase" 
    }}>
      {icon && <span>{icon}</span>}{label}
    </span>
  );
};