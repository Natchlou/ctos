// src/components/wdl/WDLTitle.tsx
import React from "react";
import { T, font } from "./tokens";

interface WDLTitleProps {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
  sub?: string;
  badge?: string;
}

export const WDLTitle = ({ level = 1, children, sub, badge }: WDLTitleProps) => {
  // On définit explicitement le Tag comme une clé valide d'élément HTML
  const Tag = `h${level}` as keyof React.JSX.IntrinsicElements;

  return (
    <div style={{ marginBottom: 30, borderLeft: `4px solid ${T.orange}`, paddingLeft: 20 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 15 }}>
        <Tag 
          style={{ 
            margin: 0, 
            fontFamily: font.display, 
            fontSize: level === 1 ? 42 : 28, 
            fontWeight: 700, 
            textTransform: "uppercase", 
            letterSpacing: "0.05em", 
            color: T.white 
          }}
        >
          {children}
        </Tag>
        {badge && (
          <span style={{ 
            background: T.orange, 
            color: T.void, 
            padding: "2px 8px", 
            fontSize: 10, 
            fontWeight: 800, 
            fontFamily: font.mono 
          }}>
            {badge}
          </span>
        )}
      </div>
      {sub && (
        <div style={{ 
          color: T.muted, 
          fontFamily: font.mono, 
          fontSize: 12, 
          marginTop: 4, 
          textTransform: "uppercase", 
          letterSpacing: "0.2em" 
        }}>
          {sub}
        </div>
      )}
    </div>
  );
};