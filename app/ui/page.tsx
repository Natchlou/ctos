"use client";
import { useState, useEffect } from "react";

const COLORS = {
  black: "#080A0D",
  darkGray: "#111418",
  medGray: "#1C2128",
  orange: "#FF6B1A",
  orangeLight: "#FF8C42",
  green: "#00FF41",
  white: "#F0F2F5",
  muted: "#6B7280",
  accent: "#E8430A",
};

const GlitchText = ({ text, className = "" }) => {
  const [glitching, setGlitching] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 200);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span
      className={className}
      style={{
        position: "relative",
        display: "inline-block",
        filter: glitching ? "none" : "none",
      }}
    >
      {glitching && (
        <>
          <span style={{
            position: "absolute", top: 0, left: "2px",
            color: COLORS.green, opacity: 0.8,
            clipPath: "polygon(0 20%, 100% 20%, 100% 40%, 0 40%)",
          }}>{text}</span>
          <span style={{
            position: "absolute", top: 0, left: "-2px",
            color: COLORS.orange, opacity: 0.8,
            clipPath: "polygon(0 60%, 100% 60%, 100% 80%, 0 80%)",
          }}>{text}</span>
        </>
      )}
      {text}
    </span>
  );
};

const ColorSwatch = ({ color, name, hex }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <div style={{
      width: "100%", height: 80, background: color,
      border: color === COLORS.black ? "1px solid #2A2A2A" : "none",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(255,255,255,0.02) 4px, rgba(255,255,255,0.02) 5px)",
      }} />
    </div>
    <div>
      <div style={{ color: COLORS.white, fontFamily: "'Rajdhani', monospace", fontWeight: 700, fontSize: 14 }}>{name}</div>
      <div style={{ color: COLORS.muted, fontFamily: "monospace", fontSize: 12 }}>{hex}</div>
    </div>
  </div>
);

const SectionTitle = ({ children }) => (
  <div style={{ marginBottom: 32, display: "flex", alignItems: "center", gap: 16 }}>
    <div style={{ width: 4, height: 24, background: COLORS.orange }} />
    <h2 style={{
      fontFamily: "'Rajdhani', sans-serif", fontWeight: 700,
      fontSize: 22, color: COLORS.white, letterSpacing: "0.15em",
      textTransform: "uppercase", margin: 0,
    }}>{children}</h2>
    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${COLORS.orange}44, transparent)` }} />
  </div>
);

export default function WatchDogsLegionBrandGuide() {
  return (
    <div style={{
      background: COLORS.black, minHeight: "100vh",
      fontFamily: "'Rajdhani', sans-serif",
      backgroundImage: `
        radial-gradient(ellipse at 20% 0%, #FF6B1A08 0%, transparent 50%),
        radial-gradient(ellipse at 80% 100%, #00FF4108 0%, transparent 50%),
        repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(255,107,26,0.03) 30px, rgba(255,107,26,0.03) 31px),
        repeating-linear-gradient(90deg, transparent, transparent 30px, rgba(255,107,26,0.03) 30px, rgba(255,107,26,0.03) 31px)
      `,
    }}>
      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${COLORS.orange}33`,
        padding: "60px 60px 40px",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: `linear-gradient(135deg, ${COLORS.orange}08 0%, transparent 60%)`,
        }} />
        <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.3em", marginBottom: 16, opacity: 0.8 }}>
          // UBISOFT TORONTO — DEDSEC BRAND SYSTEM — 2020
        </div>
        <h1 style={{
          fontFamily: "'Rajdhani', sans-serif", fontWeight: 700,
          fontSize: 64, color: COLORS.white, margin: 0,
          letterSpacing: "-0.02em", lineHeight: 1,
        }}>
          <GlitchText text="WATCH DOGS" /> <br />
          <span style={{ color: COLORS.orange, fontSize: 72 }}>LEGION</span>
        </h1>
        <p style={{ color: COLORS.muted, fontSize: 14, letterSpacing: "0.2em", marginTop: 16, fontFamily: "monospace" }}>
          BRAND & VISUAL IDENTITY SYSTEM — CHARTE GRAPHIQUE
        </p>
      </div>

      <div style={{ padding: "60px 60px", maxWidth: 1100, margin: "0 auto" }}>

        {/* Couleurs */}
        <section style={{ marginBottom: 72 }}>
          <SectionTitle>Palette de couleurs</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, marginBottom: 32 }}>
            <ColorSwatch color={COLORS.black} name="Void Black" hex="#080A0D" />
            <ColorSwatch color={COLORS.darkGray} name="Dark Interface" hex="#111418" />
            <ColorSwatch color={COLORS.orange} name="DedSec Orange" hex="#FF6B1A" />
            <ColorSwatch color={COLORS.orangeLight} name="Orange Light" hex="#FF8C42" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
            <ColorSwatch color={COLORS.green} name="Hack Green" hex="#00FF41" />
            <ColorSwatch color={COLORS.white} name="Interface White" hex="#F0F2F5" />
            <ColorSwatch color={COLORS.muted} name="Muted Grey" hex="#6B7280" />
            <ColorSwatch color={COLORS.accent} name="Alert Red-Orange" hex="#E8430A" />
          </div>
          <div style={{
            marginTop: 24, padding: 20,
            border: `1px solid ${COLORS.orange}22`,
            background: `${COLORS.orange}08`,
          }}>
            <p style={{ color: COLORS.muted, fontSize: 13, fontFamily: "monospace", margin: 0, lineHeight: 1.8 }}>
              L'orange <span style={{ color: COLORS.orange }}>#FF6B1A</span> est la couleur signature de <strong style={{ color: COLORS.white }}>DedSec</strong> — utilisée pour tous les éléments actifs, alertes, et points d'interaction. Le vert <span style={{ color: COLORS.green }}>#00FF41</span> évoque le piratage et les flux de données. Le fond sombre renforce l'immersion cyberpunk dans le Londres dystopique.
            </p>
          </div>
        </section>

        {/* Typographie */}
        <section style={{ marginBottom: 72 }}>
          <SectionTitle>Typographie</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32 }}>
              <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 16 }}>DISPLAY / TITRES</div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: 48, color: COLORS.white, lineHeight: 1 }}>Rajdhani Bold</div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: 20, color: COLORS.white, marginTop: 8 }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 16, color: COLORS.muted, marginTop: 8 }}>abcdefghijklmnopqrstuvwxyz 0123456789</div>
              <div style={{ marginTop: 16, color: COLORS.muted, fontSize: 12, fontFamily: "monospace" }}>Usage : Titres, HUD, noms de personnages</div>
            </div>
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32 }}>
              <div style={{ color: COLORS.green, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 16 }}>CODE / DATA</div>
              <div style={{ fontFamily: "monospace", fontSize: 32, color: COLORS.green, lineHeight: 1 }}>Source Code</div>
              <div style={{ fontFamily: "monospace", fontSize: 14, color: COLORS.green, marginTop: 8, opacity: 0.8 }}>01001000 01000001 01000011 01001011</div>
              <div style={{ fontFamily: "monospace", fontSize: 14, color: COLORS.muted, marginTop: 8 }}>{">"} SYSTEM OVERRIDE INITIATED_</div>
              <div style={{ marginTop: 16, color: COLORS.muted, fontSize: 12, fontFamily: "monospace" }}>Usage : Données, code, terminaux, logs</div>
            </div>
          </div>
          <div style={{ marginTop: 32, border: `1px solid ${COLORS.orange}22`, padding: 32 }}>
            <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 24 }}>HIÉRARCHIE TYPOGRAPHIQUE</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { size: 48, weight: 700, label: "H1 — 48px Bold", sample: "RÉSISTEZ. RECRUTEZ. LIBÉREZ." },
                { size: 32, weight: 700, label: "H2 — 32px Bold", sample: "Opération en cours : London Bridge" },
                { size: 20, weight: 600, label: "H3 — 20px SemiBold", sample: "Agent recruté avec succès" },
                { size: 16, weight: 400, label: "Body — 16px Regular", sample: "DedSec mobilise des hacktivistes à travers tout Londres pour libérer la ville." },
                { size: 12, weight: 400, label: "Caption — 12px", sample: "CLASSIFICATION: TOP SECRET // DEDSEC INTERNAL" },
              ].map(({ size, weight, label, sample }) => (
                <div key={label} style={{ display: "flex", gap: 24, alignItems: "baseline", borderBottom: `1px solid ${COLORS.orange}11`, paddingBottom: 12 }}>
                  <span style={{ color: COLORS.muted, fontFamily: "monospace", fontSize: 11, width: 180, flexShrink: 0 }}>{label}</span>
                  <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: size, fontWeight: weight, color: COLORS.white, lineHeight: 1.2 }}>{sample}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Éléments UI */}
        <section style={{ marginBottom: 72 }}>
          <SectionTitle>Éléments d'interface</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
            {/* Boutons */}
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32 }}>
              <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 24 }}>BOUTONS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <button style={{
                  background: COLORS.orange, color: COLORS.black,
                  border: "none", padding: "14px 28px",
                  fontFamily: "'Rajdhani', sans-serif", fontWeight: 700,
                  fontSize: 16, letterSpacing: "0.15em", textTransform: "uppercase",
                  cursor: "pointer", width: "100%",
                }}>REJOINDRE DEDSEC</button>
                <button style={{
                  background: "transparent", color: COLORS.orange,
                  border: `2px solid ${COLORS.orange}`,
                  padding: "12px 28px",
                  fontFamily: "'Rajdhani', sans-serif", fontWeight: 700,
                  fontSize: 16, letterSpacing: "0.15em", textTransform: "uppercase",
                  cursor: "pointer", width: "100%",
                }}>▶ PIRATER</button>
                <button style={{
                  background: `${COLORS.green}15`, color: COLORS.green,
                  border: `1px solid ${COLORS.green}44`,
                  padding: "12px 28px",
                  fontFamily: "monospace",
                  fontSize: 14, letterSpacing: "0.1em",
                  cursor: "pointer", width: "100%",
                }}>{">"} EXÉCUTER LE SCRIPT_</button>
              </div>
            </div>
            {/* Badges / Tags */}
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32 }}>
              <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 24 }}>BADGES & STATUTS</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {[
                  { label: "HACKER", color: COLORS.orange },
                  { label: "RÉSISTANT", color: COLORS.green },
                  { label: "AGENT ALBION", color: "#FF3333" },
                  { label: "CITOYEN", color: COLORS.muted },
                  { label: "LÉGENDE", color: "#FFD700" },
                  { label: "DÉCODAGE", color: "#00BFFF" },
                ].map(({ label, color }) => (
                  <span key={label} style={{
                    background: `${color}18`, color,
                    border: `1px solid ${color}44`,
                    padding: "6px 14px",
                    fontFamily: "'Rajdhani', sans-serif", fontWeight: 700,
                    fontSize: 13, letterSpacing: "0.15em",
                  }}>{label}</span>
                ))}
              </div>
              <div style={{ marginTop: 24 }}>
                <div style={{ color: COLORS.muted, fontFamily: "monospace", fontSize: 11, marginBottom: 12 }}>BARRE DE PROGRESSION</div>
                {[["PIRATAGE", 82, COLORS.orange], ["FURTIVITÉ", 65, COLORS.green], ["FORCE", 40, "#FF3333"]].map(([label, val, color]) => (
                  <div key={label} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ color: COLORS.muted, fontFamily: "monospace", fontSize: 11 }}>{label}</span>
                      <span style={{ color, fontFamily: "monospace", fontSize: 11 }}>{val}%</span>
                    </div>
                    <div style={{ height: 4, background: `${color}22`, position: "relative" }}>
                      <div style={{ width: `${val}%`, height: "100%", background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Motifs graphiques */}
        <section style={{ marginBottom: 72 }}>
          <SectionTitle>Motifs & Effets visuels</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {/* Scanlines */}
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32, position: "relative", overflow: "hidden" }}>
              <div style={{
                position: "absolute", inset: 0,
                backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,107,26,0.08) 2px, rgba(255,107,26,0.08) 4px)",
              }} />
              <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 12, position: "relative" }}>SCANLINES</div>
              <div style={{ color: COLORS.white, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: 18, position: "relative" }}>Effet CRT<br />rétroéclairé</div>
            </div>
            {/* Glitch */}
            <div style={{ border: `1px solid ${COLORS.green}33`, padding: 32, background: `${COLORS.green}05` }}>
              <div style={{ color: COLORS.green, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 12 }}>GLITCH / CORRUPTION</div>
              <div style={{ color: COLORS.green, fontFamily: "monospace", fontSize: 16, lineHeight: 1.8 }}>
                SY$T3M<br />
                <span style={{ opacity: 0.6 }}>HA¢KING_IN</span><br />
                <span style={{ opacity: 0.3 }}>PROGR3SS▒▒</span>
              </div>
            </div>
            {/* HUD Frame */}
            <div style={{ border: `1px solid ${COLORS.orange}22`, padding: 32, position: "relative" }}>
              <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.2em", marginBottom: 12 }}>CADRES HUD</div>
              <div style={{ border: `1px solid ${COLORS.orange}66`, padding: 16, position: "relative" }}>
                <div style={{ position: "absolute", top: -1, left: -1, width: 12, height: 12, borderTop: `2px solid ${COLORS.orange}`, borderLeft: `2px solid ${COLORS.orange}` }} />
                <div style={{ position: "absolute", top: -1, right: -1, width: 12, height: 12, borderTop: `2px solid ${COLORS.orange}`, borderRight: `2px solid ${COLORS.orange}` }} />
                <div style={{ position: "absolute", bottom: -1, left: -1, width: 12, height: 12, borderBottom: `2px solid ${COLORS.orange}`, borderLeft: `2px solid ${COLORS.orange}` }} />
                <div style={{ position: "absolute", bottom: -1, right: -1, width: 12, height: 12, borderBottom: `2px solid ${COLORS.orange}`, borderRight: `2px solid ${COLORS.orange}` }} />
                <div style={{ color: COLORS.white, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, fontSize: 18 }}>TARGET LOCKED</div>
                <div style={{ color: COLORS.orange, fontFamily: "monospace", fontSize: 11 }}>AGENT_ID: WDL-0047</div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div style={{
          borderTop: `1px solid ${COLORS.orange}22`,
          paddingTop: 32,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div style={{ color: COLORS.muted, fontFamily: "monospace", fontSize: 11 }}>
            © 2020 UBISOFT ENTERTAINMENT — WATCH DOGS: LEGION™
          </div>
          <div style={{
            color: COLORS.orange, fontFamily: "'Rajdhani', sans-serif",
            fontWeight: 700, fontSize: 14, letterSpacing: "0.2em",
          }}>
            WE ARE LEGION
          </div>
        </div>
      </div>
    </div>
  );
}