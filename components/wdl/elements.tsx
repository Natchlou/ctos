// src/components/wdl/WDLElements.tsx
import {T, font} from './tokens'

interface WDLAlertProps {
  type?: "info" | "success" | "warning" | "danger";
  title: string;
  children: React.ReactNode;
}

export const WDLAlert = ({ type = "info", title, children }: WDLAlertProps) => {
  // On définit l'objet avec un Record pour lier les clés au type WDLAlertProps['type']
  const config: Record<NonNullable<WDLAlertProps['type']>, { c: string; bg: string; icon: string }> = {
    info: { c: T.blue, bg: `${T.blue}10`, icon: "ℹ" },
    success: { c: T.green, bg: `${T.green}10`, icon: "✓" },
    warning: { c: T.orange, bg: `${T.orange}10`, icon: "⚠" },
    danger: { c: T.alert, bg: `${T.alert}10`, icon: "✖" },
  };

  const current = config[type]; // Plus d'erreur ici !

  return (
    <div style={{ background: current.bg, borderLeft: `4px solid ${current.c}`, padding: "15px 20px", marginBottom: 15 }}>
      <div style={{ color: current.c, fontFamily: font.display, fontWeight: 700, fontSize: 14, textTransform: "uppercase", marginBottom: 5, display: "flex", alignItems: "center", gap: 10 }}>
        <span>{current.icon}</span> {title}
      </div>
      <div style={{ color: T.white, fontSize: 13, opacity: 0.9 }}>{children}</div>
    </div>
  );
};