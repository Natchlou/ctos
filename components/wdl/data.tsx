// src/components/wdl/WDLData.tsx
"use client";
import { useState } from "react";
import { T, font } from "./tokens";

export const WDLTable = ({ headers, rows }: any) => (
  <div style={{ width: "100%", overflowX: "auto", border: `1px solid ${T.white}11` }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: font.mono, fontSize: 12 }}>
      <thead>
        <tr style={{ background: `${T.white}08`, textAlign: "left" }}>
          {headers.map((h: any, i: number) => (
            <th key={i} style={{ padding: "12px 15px", color: T.orange, textTransform: "uppercase", borderBottom: `1px solid ${T.orange}44` }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row: any, i: number) => (
          <tr key={i} style={{ borderBottom: `1px solid ${T.white}08`, transition: "background 0.2s" }}>
            {row.map((cell: any, j: number) => (
              <td key={j} style={{ padding: "12px 15px", color: T.white }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const WDLAccordion = ({ items }: any) => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((item: any, i: number) => (
        <div key={i} style={{ border: `1px solid ${open === i ? T.orange : T.white + '22'}`, background: open === i ? `${T.orange}08` : "transparent" }}>
          <div onClick={() => setOpen(open === i ? null : i)} style={{ padding: "12px 20px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: font.display, fontWeight: 700, color: open === i ? T.orange : T.white, textTransform: "uppercase" }}>{item.title}</span>
            <span style={{ color: T.orange }}>{open === i ? "−" : "+"}</span>
          </div>
          {open === i && <div style={{ padding: "0 20px 20px 20px", color: T.muted, fontSize: 13, lineHeight: 1.5 }}>{item.content}</div>}
        </div>
      ))}
    </div>
  );
};