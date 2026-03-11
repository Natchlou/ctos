"use client";
import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface CornerProps {
  size?: number;
  color?: string;
  pos: "tl" | "tr" | "bl" | "br";
}

interface HUDFrameProps {
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
}

interface TagProps {
  children: React.ReactNode;
  color?: string;
}

interface WDLTitleProps {
  level?: number;
  children: React.ReactNode;
  sub?: string;
  badge?: string;
}

interface WDLBadgeProps {
  label: string;
  variant?: "primary" | "success" | "danger" | "info" | "legend" | "muted";
  icon?: string;
}

interface WDLButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "outline" | "ghost" | "danger" | "hack";
  icon?: string;
  onClick?: () => void;
  disabled?: boolean;
  small?: boolean;
}

interface WDLInputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  prefix?: string;
}

interface WDLAlertProps {
  type?: "info" | "success" | "warning" | "danger";
  title?: string;
  message: string;
}

interface WDLCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
  accent?: string;
  footer?: React.ReactNode;
}

interface WDLToggleProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface WDLSelectProps {
  label?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface WDLCheckboxProps {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  accent?: string;
}

interface WDLTableColumn {
  key: string;
  label: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface WDLTableProps {
  columns: WDLTableColumn[];
  rows: any[];
  onRowClick?: (row: any) => void;
  accent?: string;
}

interface WDLAccordionItem {
  title: string;
  badge?: string;
  content: React.ReactNode;
}

interface WDLAccordionProps {
  items: WDLAccordionItem[];
  accent?: string;
}

interface WDLModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  accent?: string;
}

interface WDLBreadcrumbProps {
  items: { label: string }[];
}

interface WDLTooltipProps {
  content: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

interface WDLSidebarProps {
  items: { id: string; icon: string; label: string; badge?: number; dividerBefore?: boolean }[];
  active: string;
  onSelect: (id: string) => void;
  collapsed?: boolean;
}

interface WDLTab {
  label: string;
  icon?: string;
  count?: number;
  content: React.ReactNode;
}

interface WDLTabsProps {
  tabs: WDLTab[];
  defaultIndex?: number;
}

interface WDLMissionCardProps {
  title: string;
  zone?: string;
  difficulty?: "easy" | "medium" | "hard";
  status?: "active" | "completed" | "failed";
  objectives: { label: string; done: boolean }[];
}

interface SectionProps {
  title: string;
  id: string;
}

interface WDLAvatarProps {
  emoji?: string;
  initials?: string;
  name?: string;
  status?: "active" | "kia" | "arrested" | "idle";
  size?: "sm" | "md" | "lg";
  accent?: string;
}

interface WDLStatBarProps {
  label: string;
  value?: number;
  max?: number;
  color?: string;
}

// ─── Tokens ───────────────────────────────────────────────────────────────────
const T = {
  void: "#080A0D", dark: "#111418", panel: "#1C2128",
  orange: "#FF6B1A", orangeL: "#FF8C42", green: "#00FF41",
  white: "#F0F2F5", muted: "#6B7280", alert: "#E8430A",
  blue: "#00BFFF", gold: "#FFD700",
};
const font = {
  display: "'Rajdhani', 'Barlow Condensed', sans-serif",
  mono: "'Share Tech Mono', 'Courier New', monospace",
};

// ─── Primitives ───────────────────────────────────────────────────────────────
const Corner: React.FC<CornerProps> = ({ size = 10, color = T.orange, pos }) => {
  const s = {
    tl: { top: -1, left: -1,   borderTop:    `2px solid ${color}`, borderLeft:  `2px solid ${color}` },
    tr: { top: -1, right: -1,  borderTop:    `2px solid ${color}`, borderRight: `2px solid ${color}` },
    bl: { bottom: -1, left: -1,  borderBottom: `2px solid ${color}`, borderLeft:  `2px solid ${color}` },
    br: { bottom: -1, right: -1, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` },
  };
  return <div style={{ position: "absolute", width: size, height: size, ...s[pos] }} />;
};

const HUDFrame: React.FC<HUDFrameProps> = ({ children, color = T.orange, style = {} }) => (
  <div style={{ position: "relative", border: `1px solid ${color}33`, ...style }}>
    <Corner pos="tl" color={color} /><Corner pos="tr" color={color} />
    <Corner pos="bl" color={color} /><Corner pos="br" color={color} />
    {children}
  </div>
);

const Scanlines = () => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1,
    backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.15) 2px,rgba(0,0,0,0.15) 4px)" }} />
);

const Tag: React.FC<TagProps> = ({ children, color = T.orange }) => (
  <span style={{ background: `${color}18`, color, border: `1px solid ${color}44`,
    padding: "3px 10px", fontFamily: font.display, fontWeight: 700,
    fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase" }}>
    {children}
  </span>
);

// ─── WDLTitle ─────────────────────────────────────────────────────────────────
const WDLTitle: React.FC<WDLTitleProps> = ({ level = 1, children, sub, badge }) => {
  const sizes: Record<number, number> = { 1: 52, 2: 36, 3: 24, 4: 18 };
  const barH: Record<number, number> = { 1: 32, 2: 22, 3: 15, 4: 11 };
  return (
    <div style={{ marginBottom: 8 }}>
      {badge && <div style={{ fontFamily: font.mono, fontSize: 11, color: T.orange, letterSpacing: "0.3em", marginBottom: 8 }}>// {badge}</div>}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 4, height: barH[level], background: T.orange, flexShrink: 0 }} />
        <h1 style={{ fontFamily: font.display, fontWeight: 700, margin: 0, fontSize: sizes[level], color: T.white, lineHeight: 1, textTransform: "uppercase" }}>{children}</h1>
      </div>
      {sub && <div style={{ marginTop: 6, marginLeft: 18, fontFamily: font.mono, fontSize: 13, color: T.muted }}>{sub}</div>}
      <div style={{ marginTop: 10, marginLeft: 18, height: 1, background: `linear-gradient(90deg, ${T.orange}88, ${T.orange}22, transparent)` }} />
    </div>
  );
};

// ─── WDLBadge ─────────────────────────────────────────────────────────────────
const WDLBadge: React.FC<WDLBadgeProps> = ({ label, variant = "primary", icon }) => {
  const colors: Record<string, string> = { primary: T.orange, success: T.green, danger: T.alert, info: T.blue, legend: T.gold, muted: T.muted };
  const c = colors[variant] ?? T.orange;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: `${c}15`, color: c,
      border: `1px solid ${c}44`, padding: "5px 12px", fontFamily: font.display, fontWeight: 700,
      fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase" }}>
      {icon && <span>{icon}</span>}{label}
    </span>
  );
};

// ─── WDLButton ────────────────────────────────────────────────────────────────
const WDLButton: React.FC<WDLButtonProps> = ({ children, variant = "primary", icon, onClick, disabled, small }) => {
  const [hov, setHov] = useState(false);
  const v = {
    primary: { bg: hov ? T.orangeL : T.orange, color: T.void, border: "none", ff: font.display, fs: 15, ls: "0.15em" },
    outline: { bg: hov ? `${T.orange}18` : "transparent", color: T.orange, border: `2px solid ${T.orange}`, ff: font.display, fs: 15, ls: "0.15em" },
    ghost:   { bg: hov ? `${T.white}08` : "transparent", color: T.muted, border: `1px solid ${T.white}15`, ff: font.display, fs: 15, ls: "0.15em" },
    danger:  { bg: hov ? "#FF2200" : T.alert, color: T.white, border: "none", ff: font.display, fs: 15, ls: "0.15em" },
    hack:    { bg: hov ? `${T.green}22` : `${T.green}12`, color: T.green, border: `1px solid ${T.green}44`, ff: font.mono, fs: 13, ls: "0.05em" },
  }[variant] ?? {};
  return (
    <button onClick={onClick} disabled={disabled} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: v.bg, color: v.color, border: v.border, padding: small ? "7px 14px" : "11px 22px",
        fontFamily: v.ff, fontWeight: 700, fontSize: small ? 12 : v.fs, letterSpacing: v.ls,
        textTransform: "uppercase", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1,
        display: "inline-flex", alignItems: "center", gap: 8, transition: "all 0.15s", outline: "none" }}>
      {icon && <span>{icon}</span>}{children}
    </button>
  );
};

// ─── WDLInput ────────────────────────────────────────────────────────────────
const WDLInput: React.FC<WDLInputProps> = ({ label, placeholder, type = "text", prefix }) => {
  const [foc, setFoc] = useState(false);
  const [val, setVal] = useState("");
  return (
    <div>
      {label && <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 12, color: foc ? T.orange : T.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6, transition: "color 0.2s" }}>{label}</div>}
      <div style={{ display: "flex", alignItems: "center", border: `1px solid ${foc ? T.orange : T.muted}66`, borderLeft: `2px solid ${foc ? T.orange : T.muted}`, background: T.dark, transition: "all 0.2s" }}>
        {prefix && <span style={{ fontFamily: font.mono, fontSize: 13, color: T.orange, padding: "10px 6px 10px 14px" }}>{prefix}</span>}
        <input type={type} value={val} onChange={e => setVal(e.target.value)} placeholder={placeholder}
          onFocus={() => setFoc(true)} onBlur={() => setFoc(false)}
          style={{ background: "none", border: "none", outline: "none", fontFamily: font.mono, fontSize: 13, color: T.white, padding: prefix ? "10px 14px 10px 6px" : "10px 14px", flex: 1 }} />
        {val && <span style={{ fontFamily: font.mono, fontSize: 10, color: T.green, padding: "0 12px" }}>✓</span>}
      </div>
      {foc && <div style={{ fontFamily: font.mono, fontSize: 10, color: T.orange, marginTop: 4, letterSpacing: "0.1em" }}>{">"} SAISIE EN COURS_</div>}
    </div>
  );
};

// ─── WDLAlert ────────────────────────────────────────────────────────────────
const WDLAlert: React.FC<WDLAlertProps> = ({ type = "info", title, message }) => {
  const [visible, setVisible] = useState(true);
  const [exit, setExit] = useState(false);
  const cfg = { info: { color: T.blue, icon: "ℹ", label: "INFO" }, success: { color: T.green, icon: "✓", label: "SUCCÈS" }, warning: { color: T.orange, icon: "⚠", label: "ALERTE" }, danger: { color: T.alert, icon: "✕", label: "CRITIQUE" } }[type];
  const dismiss = () => { setExit(true); setTimeout(() => setVisible(false), 300); };
  if (!visible) return null;
  return (
    <div style={{ border: `1px solid ${cfg!.color}55`, borderLeft: `3px solid ${cfg!.color}`, background: `${cfg!.color}0D`, display: "flex", gap: 14, alignItems: "flex-start", padding: "14px 16px", opacity: exit ? 0 : 1, transform: exit ? "translateX(12px)" : "none", transition: "all 0.3s" }}>
      <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 18, color: cfg!.color, width: 22, textAlign: "center", flexShrink: 0 }}>{cfg!.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: cfg!.color, letterSpacing: "0.15em" }}>{cfg!.label}</span>
          {title && <span style={{ fontFamily: font.display, fontWeight: 600, fontSize: 14, color: T.white }}>{title}</span>}
        </div>
        <div style={{ fontFamily: font.mono, fontSize: 12, color: T.muted, lineHeight: 1.6 }}>{message}</div>
      </div>
      <button onClick={dismiss} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 16 }}>×</button>
    </div>
  );
};

// ─── WDLCard ─────────────────────────────────────────────────────────────────
const WDLCard: React.FC<WDLCardProps> = ({ title, subtitle, badge, children, accent = T.orange, footer }) => (
  <HUDFrame color={accent} style={{ background: T.dark, overflow: "hidden" }}>
    <Scanlines />
    <div style={{ position: "relative", zIndex: 2 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${accent}22`, padding: "12px 18px", background: `${accent}08` }}>
        <div>
          {subtitle && <div style={{ fontFamily: font.mono, fontSize: 10, color: T.muted, letterSpacing: "0.2em", marginBottom: 2 }}>{subtitle}</div>}
          <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 16, color: T.white, textTransform: "uppercase" }}>{title}</div>
        </div>
        {badge && <Tag color={accent}>{badge}</Tag>}
      </div>
      <div style={{ padding: "18px", color: T.muted, fontFamily: font.mono, fontSize: 13, lineHeight: 1.7 }}>{children}</div>
      {footer && <div style={{ borderTop: `1px solid ${accent}22`, padding: "10px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", background: `${accent}05` }}>{footer}</div>}
    </div>
  </HUDFrame>
);

// ─── WDLToggle ────────────────────────────────────────────────────────────────
const WDLToggle: React.FC<WDLToggleProps> = ({ label, checked, onChange, accent = T.orange }) => (
  <div onClick={() => onChange?.(!checked)} style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", userSelect: "none" }}>
    <div style={{ width: 44, height: 22, background: checked ? `${accent}33` : `${T.white}0A`, border: `1px solid ${checked ? accent : T.muted}66`, position: "relative", flexShrink: 0, transition: "all 0.2s" }}>
      <div style={{ position: "absolute", top: 3, left: checked ? 23 : 3, width: 14, height: 14, background: checked ? accent : T.muted, boxShadow: checked ? `0 0 8px ${accent}88` : "none", transition: "all 0.2s" }} />
    </div>
    {label && <div>
      <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 14, color: checked ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.1em", transition: "color 0.2s" }}>{label}</span>
      <div style={{ fontFamily: font.mono, fontSize: 10, color: checked ? accent : T.muted, letterSpacing: "0.15em", marginTop: 1 }}>{checked ? "ACTIVÉ" : "DÉSACTIVÉ"}</div>
    </div>}
  </div>
);

// ─── WDLSelect ────────────────────────────────────────────────────────────────
const WDLSelect: React.FC<WDLSelectProps> = ({ label, options = [], value, onChange, placeholder = "— SÉLECTIONNER —" }) => {
  const [open, setOpen] = useState(false);
  const [hov, setHov] = useState<string | null>(null);
  const sel = options.find(o => o.value === value);
  return (
    <div style={{ position: "relative" }}>
      {label && <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 12, color: open ? T.orange : T.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6, transition: "color 0.2s" }}>{label}</div>}
      <button onClick={() => setOpen(o => !o)} style={{ width: "100%", background: T.dark, border: `1px solid ${open ? T.orange : T.muted}66`, borderLeft: `2px solid ${open ? T.orange : T.muted}`, color: sel ? T.white : T.muted, fontFamily: font.mono, fontSize: 13, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", outline: "none", transition: "all 0.2s" }}>
        <span>{sel ? sel.label : placeholder}</span>
        <span style={{ color: T.orange, fontSize: 10, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
      </button>
      {open && (
        <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 500, background: T.dark, border: `1px solid ${T.orange}44`, borderTop: "none", maxHeight: 200, overflowY: "auto" }}>
          {options.map(opt => (
            <div key={opt.value} onClick={() => { onChange?.(opt.value); setOpen(false); }} onMouseEnter={() => setHov(opt.value)} onMouseLeave={() => setHov(null)}
              style={{ padding: "10px 14px", fontFamily: font.mono, fontSize: 13, color: opt.value === value ? T.orange : hov === opt.value ? T.white : T.muted, background: opt.value === value ? `${T.orange}15` : hov === opt.value ? `${T.white}06` : "transparent", borderLeft: opt.value === value ? `2px solid ${T.orange}` : "2px solid transparent", cursor: "pointer", transition: "all 0.1s" }}>
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── WDLCheckbox ─────────────────────────────────────────────────────────────
const WDLCheckbox: React.FC<WDLCheckboxProps> = ({ label, checked, onChange, accent = T.orange }) => (
  <div onClick={() => onChange?.(!checked)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", userSelect: "none" }}>
    <div style={{ width: 18, height: 18, border: `2px solid ${checked ? accent : T.muted}`, background: checked ? `${accent}22` : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: T.green, flexShrink: 0, transition: "all 0.15s", boxShadow: checked ? `0 0 6px ${accent}44` : "none" }}>
      {checked && <span style={{ color: accent, fontSize: 11, fontWeight: 700 }}>✓</span>}
    </div>
    {label && <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 14, color: checked ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.1em", transition: "color 0.15s" }}>{label}</span>}
  </div>
);

// ─── WDLTable ─────────────────────────────────────────────────────────────────
const WDLTable: React.FC<WDLTableProps> = ({ columns = [], rows = [], onRowClick, accent = T.orange }) => {
  const [hov, setHov] = useState<number | null>(null);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const handleSort = (key: string) => { if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortKey(key); setSortDir("asc"); } };
  const sorted = [...rows].sort((a, b) => { if (!sortKey) return 0; const cmp = String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? "")); return sortDir === "asc" ? cmp : -cmp; });
  return (
    <div style={{ background: T.dark, border: `1px solid ${accent}33`, overflow: "hidden", position: "relative" }}>
      <Scanlines />
      <table style={{ width: "100%", borderCollapse: "collapse", position: "relative", zIndex: 2 }}>
        <thead>
          <tr style={{ background: `${accent}0F`, borderBottom: `1px solid ${accent}33` }}>
            {columns.map(col => (
              <th key={col.key} onClick={() => handleSort(col.key)} style={{ padding: "11px 16px", textAlign: "left", fontFamily: font.display, fontWeight: 700, fontSize: 12, color: sortKey === col.key ? accent : T.muted, letterSpacing: "0.2em", textTransform: "uppercase", cursor: "pointer", userSelect: "none" }}>
                {col.label}{sortKey === col.key && <span style={{ fontSize: 9, marginLeft: 5 }}>{sortDir === "asc" ? "▲" : "▼"}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={i} onClick={() => onRowClick?.(row)} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}
              style={{ borderBottom: `1px solid ${accent}11`, background: hov === i ? `${accent}08` : "transparent", cursor: onRowClick ? "pointer" : "default", borderLeft: hov === i ? `2px solid ${accent}` : "2px solid transparent", transition: "all 0.15s" }}>
              {columns.map(col => (
                <td key={col.key} style={{ padding: "11px 16px", fontFamily: font.mono, fontSize: 12, color: T.white }}>{col.render ? col.render(row[col.key], row) : (row[col.key] ?? "—")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── WDLAccordion ─────────────────────────────────────────────────────────────
const WDLAccordion: React.FC<WDLAccordionProps> = ({ items = [], accent = T.orange }) => {
  const [open, setOpen] = useState<number[]>([]);
  const toggle = (i: number) => setOpen(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);
  return (
    <div>
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={i} style={{ border: `1px solid ${isOpen ? accent : T.muted}33`, borderLeft: `2px solid ${isOpen ? accent : "transparent"}`, marginBottom: 6, position: "relative", transition: "border-color 0.2s", overflow: "hidden" }}>
            <button onClick={() => toggle(i)} style={{ width: "100%", background: isOpen ? `${accent}0A` : "transparent", border: "none", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", gap: 12, transition: "background 0.2s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: font.mono, fontSize: 11, color: isOpen ? accent : T.muted }}>{isOpen ? "▼" : "▶"}</span>
                <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: isOpen ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.08em", transition: "color 0.2s" }}>{item.title}</span>
              </div>
              {item.badge && <Tag color={accent}>{item.badge}</Tag>}
            </button>
            {isOpen && (
              <div style={{ padding: "0 18px 16px 42px", fontFamily: font.mono, fontSize: 13, color: T.muted, lineHeight: 1.7, borderTop: `1px solid ${accent}15` }}>
                <div style={{ paddingTop: 12 }}>{item.content}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── WDLModal ─────────────────────────────────────────────────────────────────
const WDLModal: React.FC<WDLModalProps> = ({ open, onClose, title, subtitle, children, footer, accent = T.orange }) => {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(8,10,13,0.88)", backdropFilter: "blur(2px)" }} />
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 1001, width: "min(520px,90vw)" }}>
        <HUDFrame color={accent} style={{ background: T.dark, overflow: "hidden" }}>
          <Scanlines />
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${accent},transparent)`, animation: "wdl-scan 2s linear infinite", zIndex: 3 }} />
          <div style={{ position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${accent}22`, background: `${accent}0A` }}>
              <div>
                {subtitle && <div style={{ fontFamily: font.mono, fontSize: 10, color: T.muted, letterSpacing: "0.25em", marginBottom: 4 }}>{subtitle}</div>}
                <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 20, color: T.white, textTransform: "uppercase" }}>{title}</div>
              </div>
              <button onClick={onClose} style={{ background: "none", border: `1px solid ${T.muted}44`, color: T.muted, cursor: "pointer", fontSize: 16, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
            </div>
            <div style={{ padding: "20px", fontFamily: font.mono, fontSize: 13, color: T.muted, lineHeight: 1.7 }}>{children}</div>
            {footer && <div style={{ borderTop: `1px solid ${accent}22`, padding: "14px 20px", display: "flex", justifyContent: "flex-end", gap: 10 }}>{footer}</div>}
          </div>
        </HUDFrame>
      </div>
    </>
  );
};

// ─── WDLBreadcrumb ────────────────────────────────────────────────────────────
const WDLBreadcrumb: React.FC<WDLBreadcrumbProps> = ({ items = [] }) => (
  <nav style={{ display: "flex", alignItems: "center" }}>
    <span style={{ fontFamily: font.mono, fontSize: 12, color: T.orange, marginRight: 8 }}>~/</span>
    {items.map((item, i) => {
      const isLast = i === items.length - 1;
      return (
        <span key={i} style={{ display: "flex", alignItems: "center" }}>
          <span style={{ fontFamily: font.display, fontWeight: isLast ? 700 : 600, fontSize: 13, color: isLast ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.1em" }}>{item.label}</span>
          {!isLast && <span style={{ fontFamily: font.mono, fontSize: 11, color: `${T.orange}66`, margin: "0 10px" }}>/</span>}
        </span>
      );
    })}
    <span style={{ fontFamily: font.mono, fontSize: 13, color: T.orange, marginLeft: 3, animation: "wdl-blink 1s step-end infinite" }}>_</span>
  </nav>
);

// ─── WDLTooltip ───────────────────────────────────────────────────────────────
const WDLTooltip: React.FC<WDLTooltipProps> = ({ content, children, position = "top" }) => {
  const [vis, setVis] = useState(false);
  const pos = { top: { bottom: "calc(100% + 10px)", left: "50%", transform: "translateX(-50%)" }, bottom: { top: "calc(100% + 10px)", left: "50%", transform: "translateX(-50%)" }, left: { right: "calc(100% + 10px)", top: "50%", transform: "translateY(-50%)" }, right: { left: "calc(100% + 10px)", top: "50%", transform: "translateY(-50%)" } }[position];
  return (
    <div style={{ position: "relative", display: "inline-flex" }} onMouseEnter={() => setVis(true)} onMouseLeave={() => setVis(false)}>
      {children}
      {vis && (
        <div style={{ position: "absolute", zIndex: 999, ...pos, pointerEvents: "none", whiteSpace: "nowrap" }}>
          <div style={{ background: T.dark, border: `1px solid ${T.orange}55`, padding: "7px 12px", fontFamily: font.mono, fontSize: 11, color: T.white, boxShadow: `0 4px 16px rgba(0,0,0,0.5), 0 0 8px ${T.orange}22` }}>{content}</div>
        </div>
      )}
    </div>
  );
};

// ─── WDLSidebar ───────────────────────────────────────────────────────────────
const WDLSidebar: React.FC<WDLSidebarProps> = ({ items = [], active, onSelect, collapsed = false }) => {
  const [hov, setHov] = useState<string | null>(null);
  return (
    <div style={{ width: collapsed ? 60 : 200, background: T.dark, borderRight: `1px solid ${T.orange}22`, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", transition: "width 0.3s", flexShrink: 0 }}>
      <Scanlines />
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ padding: collapsed ? "16px 0" : "16px 16px", borderBottom: `1px solid ${T.orange}22`, background: `${T.orange}08`, display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: 10 }}>
          <div style={{ width: 26, height: 26, background: `${T.orange}22`, border: `1px solid ${T.orange}66`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>◈</div>
          {!collapsed && <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: T.orange, textTransform: "uppercase", letterSpacing: "0.15em" }}>DedSec</span>}
        </div>
        <nav style={{ flex: 1, padding: "8px 0" }}>
          {items.map(item => {
            const isActive = item.id === active;
            const isHov = item.id === hov;
            return (
              <div key={item.id}>
                {item.dividerBefore && <div style={{ height: 1, background: `${T.orange}15`, margin: "6px 0" }} />}
                <button onClick={() => onSelect?.(item.id)} onMouseEnter={() => setHov(item.id)} onMouseLeave={() => setHov(null)}
                  style={{ width: "100%", background: isActive ? `${T.orange}15` : isHov ? `${T.orange}08` : "transparent", border: "none", borderLeft: isActive ? `2px solid ${T.orange}` : "2px solid transparent", padding: collapsed ? "11px 0" : "10px 16px", display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: 10, cursor: "pointer", transition: "all 0.15s" }}>
                  <span style={{ fontSize: 15, flexShrink: 0 }}>{item.icon}</span>
                  {!collapsed && <>
                    <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: isActive ? T.orange : isHov ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.1em", flex: 1, textAlign: "left", transition: "color 0.15s" }}>{item.label}</span>
                    {item.badge != null && <span style={{ background: isActive ? T.orange : `${T.orange}33`, color: isActive ? T.void : T.orange, fontFamily: font.mono, fontSize: 10, padding: "1px 5px" }}>{item.badge}</span>}
                  </>}
                </button>
              </div>
            );
          })}
        </nav>
        {!collapsed && <div style={{ padding: "10px 16px", borderTop: `1px solid ${T.orange}15`, fontFamily: font.mono, fontSize: 9, color: T.muted, letterSpacing: "0.1em" }}>WDL-SYS v2.0.47</div>}
      </div>
    </div>
  );
};

// ─── WDLTabs ─────────────────────────────────────────────────────────────────
const WDLTabs: React.FC<WDLTabsProps> = ({ tabs = [], defaultIndex = 0 }) => {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div>
      <div style={{ display: "flex", borderBottom: `1px solid ${T.orange}33` }}>
        {tabs.map((tab, i) => {
          const isActive = i === active;
          return (
            <button key={i} onClick={() => setActive(i)} style={{ background: isActive ? `${T.orange}15` : "transparent", border: "none", borderBottom: isActive ? `2px solid ${T.orange}` : "2px solid transparent", color: isActive ? T.orange : T.muted, fontFamily: font.display, fontWeight: 700, fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", padding: "11px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, transition: "all 0.2s", marginBottom: -1 }}>
              {tab.icon && <span>{tab.icon}</span>}{tab.label}
              {tab.count != null && <span style={{ background: isActive ? T.orange : T.panel, color: isActive ? T.void : T.muted, fontFamily: font.mono, fontSize: 10, padding: "1px 5px" }}>{tab.count}</span>}
            </button>
          );
        })}
      </div>
      <div style={{ padding: "20px 4px", fontFamily: font.mono, fontSize: 13, color: T.muted, lineHeight: 1.7 }}>{tabs[active]?.content}</div>
    </div>
  );
};

// ─── WDLNotifications ────────────────────────────────────────────────────────
const WDLNotifications = () => {
  const [notifs, setNotifs] = useState([
    { id: 1, icon: "🎯", title: "Cible neutralisée", message: "Agent Albion hacké avec succès.", time: "00:03", unread: true },
    { id: 2, icon: "🔓", title: "Accès obtenu", message: "Caméras du secteur E7 compromises.", time: "00:11", unread: true },
    { id: 3, icon: "👥", title: "Recrutement", message: "Clara Malik a rejoint DedSec.", time: "02:47", unread: false },
    { id: 4, icon: "⚠️", title: "Menace détectée", message: "Présence Albion renforcée — Lambeth.", time: "04:18", unread: false },
  ]);
  const markRead = (id: number) => setNotifs(n => n.map(x => x.id === id ? { ...x, unread: false } : x));
  const markAll = () => setNotifs(n => n.map(x => ({ ...x, unread: false })));
  const unread = notifs.filter(n => n.unread).length;
  return (
    <HUDFrame style={{ background: T.dark, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: `1px solid ${T.orange}22`, background: `${T.orange}08` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 15, color: T.white, textTransform: "uppercase", letterSpacing: "0.1em" }}>Notifications</span>
          {unread > 0 && <span style={{ background: T.orange, color: T.void, fontFamily: font.display, fontWeight: 700, fontSize: 11, padding: "2px 7px" }}>{unread}</span>}
        </div>
        {unread > 0 && <button onClick={markAll} style={{ background: "none", border: "none", color: T.orange, fontFamily: font.mono, fontSize: 11, cursor: "pointer" }}>tout lire</button>}
      </div>
      {notifs.map(n => (
        <div key={n.id} onClick={() => markRead(n.id)} style={{ display: "flex", gap: 12, padding: "12px 16px", cursor: "pointer", borderBottom: `1px solid ${T.orange}11`, background: n.unread ? `${T.orange}06` : "transparent", borderLeft: n.unread ? `2px solid ${T.orange}` : "2px solid transparent", transition: "background 0.2s" }}>
          <div style={{ width: 34, height: 34, flexShrink: 0, background: T.panel, border: `1px solid ${T.orange}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>{n.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: T.white, textTransform: "uppercase" }}>{n.title}</div>
            <div style={{ fontFamily: font.mono, fontSize: 11, color: T.muted, marginTop: 2 }}>{n.message}</div>
          </div>
          <div style={{ fontFamily: font.mono, fontSize: 10, color: T.muted, paddingTop: 2 }}>{n.time}</div>
        </div>
      ))}
    </HUDFrame>
  );
};

// ─── WDLMissionCard ──────────────────────────────────────────────────────────
const WDLMissionCard: React.FC<WDLMissionCardProps> = ({ title, zone, difficulty = "medium", status = "active", objectives = [] }) => {
  const diffColor = { easy: T.green, medium: T.orange, hard: T.alert }[difficulty] ?? T.muted;
  const sc = { active: { c: T.orange, l: "EN COURS" }, completed: { c: T.green, l: "TERMINÉE" }, failed: { c: T.alert, l: "ÉCHOUÉE" } }[status];
  return (
    <HUDFrame color={sc!.c} style={{ background: T.dark }}>
      <Scanlines />
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.orange}22` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div>
              <div style={{ fontFamily: font.mono, fontSize: 10, color: T.muted, letterSpacing: "0.2em", marginBottom: 3 }}>MISSION // {zone?.toUpperCase()}</div>
              <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 18, color: T.white, textTransform: "uppercase" }}>{title}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <Tag color={sc!.c}>{sc!.l}</Tag>
              <Tag color={diffColor}>{difficulty}</Tag>
            </div>
          </div>
        </div>
        <div style={{ padding: "14px 18px" }}>
          {objectives.map((obj, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 14, height: 14, border: `1px solid ${obj.done ? T.green : T.orange}66`, background: obj.done ? `${T.green}22` : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: T.green, flexShrink: 0 }}>{obj.done ? "✓" : ""}</div>
              <span style={{ fontFamily: font.mono, fontSize: 12, color: obj.done ? T.muted : T.white, textDecoration: obj.done ? "line-through" : "none", opacity: obj.done ? 0.6 : 1 }}>{obj.label}</span>
            </div>
          ))}
        </div>
      </div>
    </HUDFrame>
  );
};

// ─── Section header ───────────────────────────────────────────────────────────
const Section: React.FC<SectionProps> = ({ title, id }) => (
  <div id={id} style={{ display: "flex", alignItems: "center", gap: 12, margin: "52px 0 28px" }}>
    <div style={{ width: 3, height: 18, background: T.orange }} />
    <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: T.orange, letterSpacing: "0.3em", textTransform: "uppercase" }}>{title}</span>
    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${T.orange}33, transparent)` }} />
  </div>
);

// ─── Toast system ─────────────────────────────────────────────────────────────
let _addToast: ((type: "success" | "error" | "info", msg: string) => void) | null = null;
const ToastContainer = () => {
  const [toasts, setToasts] = useState<Array<{ id: number; type: "success" | "error" | "info"; msg: string }>>([]);
  _addToast = (type, msg) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };
  const cfg = { success: { color: T.green, icon: "✓", label: "OPÉRATION RÉUSSIE" }, error: { color: T.alert, icon: "✕", label: "ÉCHEC SYSTÈME" }, info: { color: T.blue, icon: "◈", label: "TRANSMISSION" } };
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10, pointerEvents: "none" }}>
      {toasts.map(t => {
        const c = cfg[t.type];
        return (
          <div key={t.id} style={{ background: T.dark, border: `1px solid ${c.color}44`, borderLeft: `3px solid ${c.color}`, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12, minWidth: 260, boxShadow: `0 4px 24px ${T.void}cc`, pointerEvents: "all", position: "relative", overflow: "hidden", animation: "wdl-toast-in 0.25s ease" }}>
            <Scanlines />
            <span style={{ fontSize: 18, color: c.color, fontWeight: 700, position: "relative", zIndex: 2 }}>{c.icon}</span>
            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 11, color: c.color, letterSpacing: "0.15em", marginBottom: 2 }}>{c.label}</div>
              <div style={{ fontFamily: font.mono, fontSize: 11, color: T.muted }}>{t.msg}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── WDLAvatar ────────────────────────────────────────────────────────────────
const WDLAvatar: React.FC<WDLAvatarProps> = ({ emoji, initials, name, status = "idle", size = "md", accent = T.orange }) => {
  const sz = { sm: { box: 32, font: 14 }, md: { box: 48, font: 20 }, lg: { box: 64, font: 28 } }[size];
  const st = { active: { color: T.green }, kia: { color: T.alert }, arrested: { color: T.blue }, idle: { color: T.muted } }[status];
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ width: sz!.box, height: sz!.box, background: `${accent}18`, border: `2px solid ${accent}66`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: sz!.font, fontFamily: font.display, fontWeight: 700, color: T.white, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.1) 3px,rgba(0,0,0,0.1) 4px)", pointerEvents: "none" }} />
          <span style={{ position: "relative", zIndex: 1 }}>{emoji ?? initials ?? "?"}</span>
        </div>
        <div style={{ position: "absolute", bottom: -2, right: -2, width: 10, height: 10, background: st!.color, border: `2px solid ${T.void}`, borderRadius: "50%", boxShadow: status === "active" ? `0 0 6px ${st!.color}` : "none" }} />
      </div>
      {name && <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 11, color: T.white, textTransform: "uppercase", letterSpacing: "0.1em" }}>{name}</div>}
    </div>
  );
};

// ─── WDLStatBar ───────────────────────────────────────────────────────────────
const WDLStatBar: React.FC<WDLStatBarProps> = ({ label, value = 0, max = 100, color = T.orange }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
      <span style={{ fontFamily: font.mono, fontSize: 11, color: T.muted, letterSpacing: "0.1em" }}>{label}</span>
      <span style={{ fontFamily: font.mono, fontSize: 11, color }}>{value}<span style={{ color: T.muted, fontSize: 9 }}>/{max}</span></span>
    </div>
    <div style={{ height: 3, background: `${color}18` }}>
      <div style={{ width: `${(value / max) * 100}%`, height: "100%", background: color, boxShadow: `0 0 8px ${color}88`, transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)" }} />
    </div>
  </div>
);
// ─── APP ─────────────────────────────────────────────────────────────────────
type ModalVariant = "default" | "danger" | "success";

export default function App() {
  const [sidebarActive, setSidebarActive] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalVariant, setModalVariant] = useState<ModalVariant>("default");
  const [toggles, setToggles] = useState({ surveillance: true, vpn: true, notifications: false, stealth: false });
  const [checkboxes, setCheckboxes] = useState({ a: true, b: false, c: true });
  const [selectVal, setSelectVal] = useState("lambeth");
  const [radioVal, setRadioVal] = useState("hack");

  const navItems = [
    { id: "dashboard",     icon: "⊞",  label: "Dashboard" },
    { id: "agents",        icon: "👥", label: "Agents",    badge: 12 },
    { id: "missions",      icon: "🎯", label: "Missions",  badge: 3 },
    { id: "map",           icon: "🗺", label: "Carte" },
    { id: "comms",         icon: "📡", label: "Comms",     badge: 5 },
    { id: "settings",      icon: "⚙",  label: "Paramètres", dividerBefore: true },
  ];

  const modalConfigs = {
    default: { title: "Confirmer l'opération", sub: "ACTION // REQUISE", accent: T.orange, content: "Vous êtes sur le point de lancer l'opération Blackout dans le secteur Tower Bridge. Cette action est irréversible et déclenchera une alerte Albion niveau 3." },
    danger:  { title: "Agent en danger", sub: "ALERTE // CRITIQUE", accent: T.alert, content: "L'agent Dalton Wolfe a été détecté par les forces Albion. Extraction immédiate recommandée. Risque de perte définitive si vous n'agissez pas dans les 60 secondes." },
    success: { title: "Mission accomplie", sub: "STATUS // CONFIRMÉ", accent: T.green, content: "L'opération ctOS Blackout a été exécutée avec succès. 3 serveurs compromis, 14 fichiers extraits. Aucun agent compromis. Retrait sécurisé en cours." },
  };

  const mc = modalConfigs[modalVariant];

  const tableData = [
    { name: "Dalton Wolfe", role: "Vétéran SAS", zone: "Lambeth", status: "active" },
    { name: "Nowt Bishop", role: "Hacktiviste", zone: "City", status: "active" },
    { name: "Hamish Bolaji", role: "Livreur / Drone", zone: "Southwark", status: "arrested" },
    { name: "Lyra Singh", role: "Avocate", zone: "Westminster", status: "idle" },
    { name: "Kavya Nair", role: "Ingénieure réseau", zone: "Canary Wharf", status: "active" },
  ];

  const statusColors = { active: T.green, arrested: T.blue, idle: T.muted, kia: T.alert };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&family=Share+Tech+Mono&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080A0D; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #111418; }
        ::-webkit-scrollbar-thumb { background: #FF6B1A44; }
        input::placeholder { color: #6B7280; opacity: 0.7; }
        @keyframes wdl-scan    { from { transform:translateX(-100%) } to { transform:translateX(100%) } }
        @keyframes wdl-blink   { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes wdl-toast-in{ from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
      `}</style>

      <ToastContainer />

      <WDLModal open={modalOpen} onClose={() => setModalOpen(false)} title={mc.title} subtitle={mc.sub} accent={mc.accent}
        footer={<>
          <WDLButton variant="ghost" small onClick={() => setModalOpen(false)}>Annuler</WDLButton>
          <WDLButton variant={modalVariant === "danger" ? "danger" : modalVariant === "success" ? "hack" : "primary"} small onClick={() => { setModalOpen(false); _addToast?.(modalVariant === "danger" ? "error" : "success", "Action confirmée."); }}>
            {modalVariant === "danger" ? "Extraire" : modalVariant === "success" ? "Confirmer" : "Lancer"}
          </WDLButton>
        </>}
      >
        {mc.content}
      </WDLModal>

      <div style={{ display: "flex", minHeight: "100vh", background: T.void, backgroundImage: `radial-gradient(ellipse at 10% 0%,#FF6B1A09 0%,transparent 50%),radial-gradient(ellipse at 90% 100%,#00FF4107 0%,transparent 50%),repeating-linear-gradient(0deg,transparent,transparent 40px,#FF6B1A03 40px,#FF6B1A03 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,#FF6B1A03 40px,#FF6B1A03 41px)` }}>

        {/* Sidebar */}
        <WDLSidebar items={navItems} active={sidebarActive} onSelect={setSidebarActive} collapsed={sidebarCollapsed} />

        {/* Main */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>

          {/* Topbar */}
          <div style={{ borderBottom: `1px solid ${T.orange}22`, padding: "14px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", background: `${T.dark}cc`, backdropFilter: "blur(8px)", position: "sticky", top: 0, zIndex: 100 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button onClick={() => setSidebarCollapsed(c => !c)} style={{ background: "none", border: `1px solid ${T.orange}33`, color: T.orange, cursor: "pointer", padding: "6px 10px", fontFamily: font.mono, fontSize: 13, transition: "all 0.15s" }}>
                {sidebarCollapsed ? "▶▶" : "◀◀"}
              </button>
              <WDLBreadcrumb items={[{ label: "DedSec" }, { label: "Londres" }, { label: navItems.find(i => i.id === sidebarActive)?.label ?? "—" }]} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <WDLAvatar emoji="💻" status="active" size="sm" />
              <WDLBadge label="En ligne" variant="success" />
            </div>
          </div>

          {/* Content */}
          <div style={{ padding: "32px", maxWidth: 1100, width: "100%", margin: "0 auto" }}>

            {/* Page title */}
            <WDLTitle level={1} badge="DEDSEC-LDN // COMPONENT LIBRARY" sub="Bibliothèque de composants — Watch Dogs Legion Design System">
              UI Components
            </WDLTitle>

            {/* ── TITRES ── */}
            <Section title="Titres" id="titles" />
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <WDLTitle level={2} badge="h2">Opération en cours</WDLTitle>
              <WDLTitle level={3} badge="h3" sub="Sous-titre disponible pour les niveaux inférieurs">Statut des agents</WDLTitle>
            </div>

            {/* ── BADGES & AVATARS ── */}
            <Section title="Badges & Avatars" id="badges" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
              <WDLBadge label="Primary" variant="primary" icon="⚡" />
              <WDLBadge label="Succès" variant="success" icon="✓" />
              <WDLBadge label="Danger" variant="danger" icon="⚠" />
              <WDLBadge label="Info" variant="info" icon="◈" />
              <WDLBadge label="Légende" variant="legend" icon="★" />
              <WDLBadge label="Hors ligne" variant="muted" />
            </div>
            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              {[["🪖", "Dalton", "active", "md"], ["💻", "Nowt", "active", "md"], ["📦", "Hamish", "arrested", "md"], ["⚖️", "Lyra", "idle", "sm"], ["🎯", null, "kia", "lg"]].map(([e, n, s, sz], i) => (
                <WDLAvatar key={i} emoji={e as string} name={n || undefined} status={s as WDLAvatarProps['status']} size={sz as WDLAvatarProps['size']} />
              ))}
            </div>

            {/* ── BOUTONS ── */}
            <Section title="Boutons & Tooltips" id="buttons" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <WDLTooltip content="Pirater le système cible" position="top"><WDLButton variant="primary" icon="⚡" onClick={() => _addToast?.("success", "Piratage réussi — accès obtenu.")}>Pirater</WDLButton></WDLTooltip>
              <WDLTooltip content="Rejoindre l'équipe" position="top"><WDLButton variant="outline" icon="▶">Rejoindre</WDLButton></WDLTooltip>
              <WDLTooltip content="Exécuter un script terminal" position="top"><WDLButton variant="hack" icon=">_" onClick={() => _addToast?.("info", "Script exécuté — 3 processus injectés.")}>Run script</WDLButton></WDLTooltip>
              <WDLTooltip content="Abandonner la mission" position="top"><WDLButton variant="danger" icon="✕" onClick={() => _addToast?.("error", "Mission abandonnée.")}>Abandonner</WDLButton></WDLTooltip>
              <WDLButton variant="ghost">Annuler</WDLButton>
              <WDLButton variant="primary" disabled>Indisponible</WDLButton>
            </div>

            {/* ── FORMULAIRES ── */}
            <Section title="Formulaires" id="forms" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 28 }}>
              <WDLInput label="Identifiant agent" placeholder="agent_id@dedsec.net" prefix=">" />
              <WDLInput label="Clé d'accès" type="password" placeholder="••••••••••••" prefix="🔑" />
              <WDLSelect label="Secteur cible" value={selectVal} onChange={setSelectVal}
                options={[{ value: "lambeth", label: "Lambeth" }, { value: "city", label: "City of London" }, { value: "westminster", label: "Westminster" }, { value: "canary", label: "Canary Wharf" }, { value: "southwark", label: "Southwark" }]} />
              <div>
                <div style={{ fontFamily: font.display, fontWeight: 700, fontSize: 12, color: T.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 10 }}>Mode opération</div>
                <div style={{ display: "flex", gap: 10 }}>
                  {["hack", "stealth", "assault"].map(m => (
                    <div key={m} onClick={() => setRadioVal(m)} style={{ flex: 1, padding: "10px 10px", border: `1px solid ${radioVal === m ? T.orange : T.muted}33`, borderLeft: `2px solid ${radioVal === m ? T.orange : "transparent"}`, background: radioVal === m ? `${T.orange}0A` : "transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s" }}>
                      <div style={{ width: 14, height: 14, border: `2px solid ${radioVal === m ? T.orange : T.muted}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {radioVal === m && <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.orange, boxShadow: `0 0 6px ${T.orange}` }} />}
                      </div>
                      <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 12, color: radioVal === m ? T.white : T.muted, textTransform: "uppercase", letterSpacing: "0.08em" }}>{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Toggles & Checkboxes */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <HUDFrame style={{ background: T.dark, padding: "20px" }}>
                <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ fontFamily: font.mono, fontSize: 10, color: T.orange, letterSpacing: "0.2em", marginBottom: 4 }}>TOGGLES</div>
                  {Object.entries(toggles).map(([k, v]) => (
                    <WDLToggle key={k} label={k} checked={v} onChange={(val) => setToggles(t => ({ ...t, [k]: val }))} accent={k === "vpn" ? T.green : k === "stealth" ? T.blue : T.orange} />
                  ))}
                </div>
              </HUDFrame>
              <HUDFrame style={{ background: T.dark, padding: "20px" }}>
                <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ fontFamily: font.mono, fontSize: 10, color: T.orange, letterSpacing: "0.2em", marginBottom: 4 }}>CHECKBOXES</div>
                  <WDLCheckbox label="Accès serveur ctOS" checked={checkboxes.a} onChange={v => setCheckboxes(c => ({ ...c, a: v }))} />
                  <WDLCheckbox label="Cameras désactivées" checked={checkboxes.b} onChange={v => setCheckboxes(c => ({ ...c, b: v }))} accent={T.green} />
                  <WDLCheckbox label="Exfiltration confirmée" checked={checkboxes.c} onChange={v => setCheckboxes(c => ({ ...c, c: v }))} accent={T.blue} />
                </div>
              </HUDFrame>
            </div>

            {/* ── ALERTS ── */}
            <Section title="Alertes" id="alerts" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <WDLAlert type="info"    title="Connexion sécurisée"  message="Tunnel VPN DedSec actif. Toutes les communications sont chiffrées via le réseau ctOS." />
              <WDLAlert type="success" title="Recrutement réussi"   message="Kavya Nair a été recrutée. Compétences : Hacking avancé, Accès infrastructures." />
              <WDLAlert type="warning" title="Niveau de menace"     message="Albion a renforcé sa présence dans le secteur Tower Bridge. Procédez avec prudence." />
              <WDLAlert type="danger"  title="Intrusion détectée"   message="Une intrusion a été détectée sur le serveur principal. Déconnexion immédiate recommandée." />
            </div>

            {/* ── TOASTS ── */}
            <Section title="Toasts" id="toasts" />
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <WDLButton variant="hack"    onClick={() => _addToast?.("success", "Système ennemi compromis avec succès.")}>✓ Succès</WDLButton>
              <WDLButton variant="danger"  onClick={() => _addToast?.("error",   "Connexion interrompue — agent détecté.")}>✕ Erreur</WDLButton>
              <WDLButton variant="outline" onClick={() => _addToast?.("info",    "Nouveau message chiffré reçu de DedSec.")}>◈ Info</WDLButton>
            </div>

            {/* ── MODALS ── */}
            <Section title="Modals" id="modals" />
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {[["default", "primary", "Opération"], ["danger", "danger", "Alerte critique"], ["success", "hack", "Succès"]].map(([variant, btnVariant, label]) => (
                <WDLButton key={variant} variant={btnVariant as WDLButtonProps['variant']} onClick={() => { setModalVariant(variant as ModalVariant); setModalOpen(true); }}>
                  Ouvrir — {label}
                </WDLButton>
              ))}
            </div>

            {/* ── TABS + CONTENU ── */}
            <Section title="Onglets" id="tabs" />
            <HUDFrame style={{ background: T.dark }}>
              <div style={{ position: "relative", zIndex: 2 }}>
                <WDLTabs tabs={[
                  {
                    label: "Stats", icon: "📊",
                    content: (
                      <div style={{ maxWidth: 420 }}>
                        <WDLStatBar label="Piratage"   value={87} color={T.orange} />
                        <WDLStatBar label="Furtivité"  value={62} color={T.green} />
                        <WDLStatBar label="Force"      value={45} color={T.blue} />
                        <WDLStatBar label="Charisme"   value={91} color={T.gold} />
                        <WDLStatBar label="Résistance" value={33} color={T.alert} />
                      </div>
                    ),
                  },
                  {
                    label: "Missions", icon: "🎯", count: 2,
                    content: (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        <WDLMissionCard title="Opération Blackout" zone="City" difficulty="hard" status="active" objectives={[{ label: "Infiltrer le QG", done: true }, { label: "Extraire les données", done: true }, { label: "Exfiltration", done: false }]} />
                        <WDLMissionCard title="Hack ctOS" zone="Lambeth" difficulty="medium" status="completed" objectives={[{ label: "Serveur central", done: true }, { label: "Désactiver cams", done: true }]} />
                      </div>
                    ),
                  },
                  {
                    label: "Notifs", icon: "🔔", count: 2,
                    content: <WDLNotifications />,
                  },
                ]} />
              </div>
            </HUDFrame>

            {/* ── TABLE ── */}
            <Section title="Tableau" id="table" />
            <WDLTable
              columns={[
                { key: "name",   label: "Agent" },
                { key: "role",   label: "Rôle" },
                { key: "zone",   label: "Zone" },
                { key: "status", label: "Statut", render: (v: string) => (
                  <span style={{ fontFamily: font.mono, fontSize: 11, color: statusColors[v as keyof typeof statusColors] ?? T.muted, letterSpacing: "0.1em" }}>◉ {v?.toUpperCase()}</span>
                )},
              ]}
              rows={tableData}
              onRowClick={(row) => _addToast?.("info", `Agent sélectionné : ${row.name}`)}
            />

            {/* ── CARDS ── */}
            <Section title="Cards" id="cards" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <WDLCard title="Rapport de piratage" subtitle="LOG // 04:27:13" badge="Actif" accent={T.orange} footer={<><span style={{ fontFamily: font.mono, fontSize: 10, color: T.muted }}>ID: WDL-2025-0047</span><WDLButton variant="outline" small>Détails</WDLButton></>}>
                Accès obtenu aux serveurs ctOS de Lambeth. 3 caméras neutralisées. 14 fichiers classifiés extraits sans incident.
              </WDLCard>
              <WDLCard title="Alerte sectorielle" subtitle="ZONE // EAST LONDON" badge="Critique" accent={T.alert} footer={<><span style={{ fontFamily: font.mono, fontSize: 10, color: T.muted }}>MAJ: 00:02:47</span><WDLButton variant="danger" small>Évacuer</WDLButton></>}>
                Présence Albion renforcée dans le secteur E7. 12 unités déployées. Niveau de menace : CRITIQUE.
              </WDLCard>
              <WDLCard title="Nouveau recrutement" subtitle="PROFIL // CIVIL" badge="Nouveau" accent={T.green} footer={<><span style={{ fontFamily: font.mono, fontSize: 10, color: T.muted }}>Compatibilité: 94%</span><WDLButton variant="hack" small>Recruter</WDLButton></>}>
                Cible : Ingénieure réseau chez ctOS. Compétences : Hacking Lvl.4, Accès infrastructures Albion.
              </WDLCard>
              <WDLCard title="Transmission chiffrée" subtitle="COMMS // DEDSEC" badge="Non lu" accent={T.blue}>
                Message reçu depuis le serveur miroir. Clé PGP vérifiée. Coordonnées du prochain point de ralliement confirmées.
              </WDLCard>
            </div>

            {/* ── ACCORDION ── */}
            <Section title="Accordéon" id="accordion" />
            <WDLAccordion items={[
              { title: "Protocole d'infiltration", badge: "NIVEAU 3", content: "Approche par les sous-sols du bâtiment Albion. Désactiver les capteurs thermiques avant l'entrée. Temps estimé : 4 minutes. Fenêtre de tir : 22h00 – 23h30." },
              { title: "Armes & équipements", badge: "CONFIDENTIEL", content: "Drone de combat (niveau 2), Brouilleur de communication portatif, Kit de piratage mobile v3.1, Pistolet silencieux (chargeur + 2 recharges)." },
              { title: "Plan d'exfiltration", content: "Sortie via le toit — accès hélitreuillage à 23h45. Zone de repli : entrepôt Southwark. Temps de réaction Albion estimé : 8 minutes après déclenchement d'alerte." },
              { title: "Communication d'urgence", content: "Canal sécurisé DedSec : fréquence 433.92 MHz. Mot de code extraction : LEGION. Si compromis : effacer tous les fichiers et activer le protocole fantôme." },
            ]} />

            {/* Footer */}
            <div style={{ borderTop: `1px solid ${T.orange}22`, marginTop: 60, paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: font.mono, fontSize: 10, color: T.muted, letterSpacing: "0.1em" }}>© 2025 DEDSEC-LDN // COMPONENT LIBRARY v2.0.47</span>
              <span style={{ fontFamily: font.display, fontWeight: 700, fontSize: 13, color: T.orange, letterSpacing: "0.2em" }}>WE ARE LEGION</span>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}