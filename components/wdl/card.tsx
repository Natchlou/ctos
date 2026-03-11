// src/components/wdl/WDLCard.tsx
import { T, font } from "./tokens";
import { HUDFrame } from "./Primitives";

export const WDLCard = ({ title, children, footer, color = T.orange }: any) => (
  <HUDFrame color={color} style={{ background: `${T.panel}CC`, backdropFilter: "blur(10px)" }}>
    <div style={{ padding: 20 }}>
      {title && <div style={{ color: color, fontFamily: font.display, fontWeight: 700, textTransform: "uppercase", fontSize: 14, marginBottom: 15, borderBottom: `1px solid ${color}33`, paddingBottom: 10, letterSpacing: "0.1em" }}>{title}</div>}
      <div style={{ color: T.white, fontSize: 14, lineHeight: 1.6 }}>{children}</div>
      {footer && <div style={{ marginTop: 20, paddingTop: 10, borderTop: `1px dotted ${T.muted}44`, color: T.muted, fontFamily: font.mono, fontSize: 11 }}>{footer}</div>}
    </div>
  </HUDFrame>
);