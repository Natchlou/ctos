// src/components/wdl/WDLInput.tsx
import { T, font } from "./tokens";

export const WDLInput = ({ label, placeholder, type = "text", prefix }: any) => (
  <div style={{ marginBottom: 20 }}>
    {label && <label style={{ display: "block", color: T.muted, fontFamily: font.mono, fontSize: 10, textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.1em" }}>{label}</label>}
    <div style={{ display: "flex", background: `${T.white}08`, border: `1px solid ${T.white}22`, borderRadius: 2 }}>
      {prefix && <div style={{ padding: "10px 15px", background: `${T.white}10`, color: T.orange, fontFamily: font.mono, fontSize: 13, borderRight: `1px solid ${T.white}22` }}>{prefix}</div>}
      <input type={type} placeholder={placeholder} style={{ flex: 1, background: "transparent", border: "none", color: T.white, padding: "10px 15px", fontFamily: font.mono, fontSize: 13, outline: "none" }} />
    </div>
  </div>
);