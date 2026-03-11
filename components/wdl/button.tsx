// src/components/wdl/WDLButton.tsx
"use client";
import { useState } from "react";
import { T, font } from "./tokens";

export const WDLButton = ({ children, variant = "primary", icon, onClick, disabled, small }: any) => {
  const [hov, setHov] = useState(false);
  const v = {
    primary: { bg: hov ? T.orangeL : T.orange, color: T.void, border: "none" },
    outline: { bg: hov ? `${T.orange}18` : "transparent", color: T.orange, border: `2px solid ${T.orange}` },
    ghost:   { bg: hov ? `${T.white}10` : "transparent", color: T.white, border: `1px solid ${T.white}33` },
    danger:  { bg: hov ? T.alert : "transparent", color: hov ? T.white : T.alert, border: `1px solid ${T.alert}` },
    hack:    { bg: hov ? `${T.green}22` : `${T.green}12`, color: T.green, border: `1px solid ${T.green}44` },
  }[variant as string] || {};

  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: small ? "7px 14px" : "11px 22px",
        fontFamily: variant === 'hack' ? font.mono : font.display,
        fontSize: small ? 12 : 14,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        opacity: disabled ? 0.5 : 1,
        ...v
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
};