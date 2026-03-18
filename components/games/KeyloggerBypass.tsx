"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface KeyloggerBypassProps {
  /** Nombre de touches à taper pour valider (défaut: 6) */
  sequenceLength?: number;
  /** Durée d'affichage de chaque touche en ms (défaut: 1200) */
  displayDuration?: number;
  /** Délai entre chaque nouvelle touche en ms (défaut: 400) */
  interval?: number;
  onSuccess: () => void;
  onFailure: () => void;
}

const KEYS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
const SPECIAL: Record<string, string> = {
  " ": "SPC",
};

function randomKey() {
  return KEYS[Math.floor(Math.random() * KEYS.length)];
}

type KeySlot = {
  key: string;
  id: number;
  state: "incoming" | "active" | "hit" | "missed" | "gone";
};

type Phase = "idle" | "playing" | "result";

export default function KeyloggerBypass({
  sequenceLength = 6,
  displayDuration = 1200,
  interval = 400,
  onSuccess,
  onFailure,
}: KeyloggerBypassProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [slots, setSlots] = useState<KeySlot[]>([]);
  const [result, setResult] = useState<"success" | "failure" | null>(null);
  const [scanline, setScanline] = useState(0);
  const [glitch, setGlitch] = useState(false);

  // Track progress
  const totalRef = useRef(0);
  const hitRef = useRef(0);
  const missRef = useRef(0);
  const callbackFiredRef = useRef(false);
  const slotIdRef = useRef(0);
  const activeSlotRef = useRef<KeySlot | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spawnTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(0);

  // Scanline
  useEffect(() => {
    const t = setInterval(() => setScanline((s) => (s + 1) % 100), 25);
    return () => clearInterval(t);
  }, []);

  // Glitch effect on key appear
  const triggerGlitch = () => {
    setGlitch(true);
    setTimeout(() => setGlitch(false), 120);
  };

  const endGame = useCallback((hits: number, total: number) => {
    if (callbackFiredRef.current) return;
    callbackFiredRef.current = true;
    const success = hits === total;
    setResult(success ? "success" : "failure");
    setPhase("result");
    if (success) onSuccess();
    else onFailure();
  }, [onSuccess, onFailure]);

  const spawnNext = useCallback(() => {
    if (remainingRef.current <= 0) return;
    remainingRef.current -= 1;

    const key = randomKey();
    const id = ++slotIdRef.current;
    const slot: KeySlot = { key, id, state: "incoming" };

    triggerGlitch();

    setSlots((prev) => [...prev, slot]);

    // Transition to active after short flash
    setTimeout(() => {
      setSlots((prev) =>
        prev.map((s) => (s.id === id ? { ...s, state: "active" } : s))
      );
      activeSlotRef.current = { key, id, state: "active" };
    }, 80);

    // Auto-miss if not hit in time
    timeoutRef.current = setTimeout(() => {
      setSlots((prev) =>
        prev.map((s) =>
          s.id === id && s.state === "active" ? { ...s, state: "missed" } : s
        )
      );
      if (activeSlotRef.current?.id === id) {
        activeSlotRef.current = null;
        missRef.current += 1;
      }

      // Fade out
      setTimeout(() => {
        setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, state: "gone" } : s)));
      }, 300);

      // Spawn next or end
      const remaining = remainingRef.current;
      if (remaining > 0) {
        spawnTimeoutRef.current = setTimeout(spawnNext, interval);
      } else {
        setTimeout(() => {
          endGame(hitRef.current, totalRef.current);
        }, 500);
      }
    }, displayDuration);
  }, [displayDuration, interval, endGame]);

  const handleStart = () => {
    callbackFiredRef.current = false;
    hitRef.current = 0;
    missRef.current = 0;
    totalRef.current = sequenceLength;
    remainingRef.current = sequenceLength;
    slotIdRef.current = 0;
    activeSlotRef.current = null;
    setSlots([]);
    setResult(null);
    setPhase("playing");

    setTimeout(() => spawnNext(), 600);
  };

  const handleReset = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (spawnTimeoutRef.current) clearTimeout(spawnTimeoutRef.current);
    callbackFiredRef.current = false;
    hitRef.current = 0;
    missRef.current = 0;
    activeSlotRef.current = null;
    setSlots([]);
    setResult(null);
    setPhase("idle");
  };

  // Keyboard handler
  useEffect(() => {
    if (phase !== "playing") return;

    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const pressed = e.key.toUpperCase();
      const active = activeSlotRef.current;
      if (!active || active.state !== "active") return;

      if (pressed === active.key) {
        // Hit!
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        hitRef.current += 1;
        activeSlotRef.current = null;

        setSlots((prev) =>
          prev.map((s) => (s.id === active.id ? { ...s, state: "hit" } : s))
        );

        setTimeout(() => {
          setSlots((prev) =>
            prev.map((s) => (s.id === active.id ? { ...s, state: "gone" } : s))
          );
        }, 300);

        const remaining = remainingRef.current;
        if (remaining > 0) {
          spawnTimeoutRef.current = setTimeout(spawnNext, interval);
        } else {
          setTimeout(() => {
            endGame(hitRef.current, totalRef.current);
          }, 500);
        }
      } else {
        // Wrong key — flash the slot red briefly
        setSlots((prev) =>
          prev.map((s) =>
            s.id === active.id ? { ...s, state: "missed" } : s
          )
        );
        setTimeout(() => {
          setSlots((prev) =>
            prev.map((s) =>
              s.id === active.id ? { ...s, state: "active" } : s
            )
          );
        }, 150);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, spawnNext, interval, endGame]);

  const progress = totalRef.current > 0
    ? Math.round((hitRef.current / totalRef.current) * 100)
    : 0;

  const visibleSlots = slots.filter((s) => s.state !== "gone");

  return (
    <div style={styles.root}>
      {/* Scanline */}
      <div
        style={{
          ...styles.scanline,
          backgroundImage: `linear-gradient(
            transparent ${scanline}%,
            rgba(0,255,136,0.025) ${scanline}%,
            rgba(0,255,136,0.025) ${scanline + 2}%,
            transparent ${scanline + 2}%
          )`,
        }}
      />

      {/* Glitch overlay */}
      {glitch && <div style={styles.glitchOverlay} />}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerIcon}>⌨</span>
          <span style={styles.headerTitle}>KEYLOGGER BYPASS</span>
        </div>
        <div style={styles.headerRight}>
          <span style={{ ...styles.statusDot, background: phase === "playing" ? "#ff8c00" : phase === "result" && result === "success" ? "#00ff88" : phase === "result" ? "#ff3e3e" : "#4a7a4a" }} />
          <span style={styles.statusText}>
            {phase === "idle" ? "STANDBY" : phase === "playing" ? "INTERCEPTING" : result === "success" ? "BYPASSED" : "BLOCKED"}
          </span>
        </div>
      </div>

      <div style={styles.divider} />

      {/* Subtitle */}
      <div style={styles.subtitle}>
        <span style={styles.subtitleLabel}>INTERCEPT MODE</span>
        <span style={styles.subtitleSep}>//</span>
        <span style={styles.subtitleValue}>TYPE THE KEY BEFORE IT VANISHES</span>
      </div>

      {/* Main arena */}
      <div style={styles.arena}>
        {phase === "idle" && (
          <div style={styles.idleContent}>
            <div style={styles.idleIcon}>⌨</div>
            <div style={styles.idleText}>AWAITING SIGNAL INTERCEPT</div>
          </div>
        )}

        {phase === "playing" && (
          <>
            {/* Key display */}
            <div style={styles.keyDisplay}>
              {visibleSlots.length === 0 ? (
                <div style={styles.waitingDots}>
                  <span style={{ animationDelay: "0ms", ...styles.dot }}>·</span>
                  <span style={{ animationDelay: "200ms", ...styles.dot }}>·</span>
                  <span style={{ animationDelay: "400ms", ...styles.dot }}>·</span>
                </div>
              ) : (
                visibleSlots.map((slot) => (
                  <div
                    key={slot.id}
                    style={{
                      ...styles.keySlot,
                      ...(slot.state === "incoming" ? styles.keyIncoming : {}),
                      ...(slot.state === "active" ? styles.keyActive : {}),
                      ...(slot.state === "hit" ? styles.keyHit : {}),
                      ...(slot.state === "missed" ? styles.keyMissed : {}),
                    }}
                  >
                    <div style={styles.keyChar}>{slot.key}</div>
                    {slot.state === "active" && (
                      <div style={styles.keyTimer}>
                        <div
                          style={{
                            ...styles.keyTimerBar,
                            animation: `shrink ${displayDuration}ms linear forwards`,
                          }}
                        />
                      </div>
                    )}
                    <div style={styles.keyCornerTL} />
                    <div style={styles.keyCornerTR} />
                    <div style={styles.keyCornerBL} />
                    <div style={styles.keyCornerBR} />
                  </div>
                ))
              )}
            </div>

            {/* Progress bar */}
            <div style={styles.progressSection}>
              <div style={styles.progressLabel}>
                <span style={{ color: "#4a7a4a", fontSize: "9px", letterSpacing: "2px" }}>INTERCEPT</span>
                <span style={{ color: "#00ff88", fontSize: "9px", letterSpacing: "1px" }}>{hitRef.current}/{totalRef.current}</span>
              </div>
              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${(hitRef.current / totalRef.current) * 100}%`,
                  }}
                />
              </div>
            </div>
          </>
        )}

        {phase === "result" && (
          <div style={styles.resultContent}>
            <div
              style={{
                ...styles.resultBanner,
                borderColor: result === "success" ? "#00ff88" : "#ff3e3e",
                boxShadow: result === "success"
                  ? "0 0 24px rgba(0,255,136,0.25)"
                  : "0 0 24px rgba(255,62,62,0.25)",
              }}
            >
              <span style={{ fontSize: "32px", color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
                {result === "success" ? "◈" : "✕"}
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "14px", letterSpacing: "3px", fontWeight: "700", color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
                  {result === "success" ? "KEYLOGGER BYPASSED" : "SIGNAL LOST"}
                </span>
                <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a6a4a" }}>
                  {result === "success"
                    ? `${totalRef.current}/${totalRef.current} KEYS INTERCEPTED`
                    : `${hitRef.current}/${totalRef.current} KEYS INTERCEPTED`}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={styles.divider} />

      {/* Controls */}
      <div style={styles.controls}>
        {phase === "idle" && (
          <button style={styles.btnPrimary} onClick={handleStart}>
            <span>⬡</span> INITIATE INTERCEPT
          </button>
        )}
        {phase === "result" && (
          <button style={styles.btnSecondary} onClick={handleReset}>
            <span>↺</span> REINITIALIZE
          </button>
        )}
        {phase === "playing" && (
          <div style={styles.hint}>
            <span style={styles.hintKey}>↑ TYPE THE KEY</span>
            <span style={{ fontSize: "9px", letterSpacing: "1px", color: "#2a4a2a" }}>before the timer runs out</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.footerText}>DEDSEC OPERATIVE TOOL v3.1.4</span>
        <span style={styles.footerSep}>·</span>
        <span style={styles.footerText}>ALBION SYSTEMS OVERRIDE</span>
      </div>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: "relative",
    background: "#060d06",
    border: "1px solid #1a3a1a",
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
    padding: "20px 24px",
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    color: "#c8ffd4",
    overflow: "hidden",
    userSelect: "none",
    display: "flex",
    flexDirection: "column",
  },
  scanline: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    zIndex: 10,
  },
  glitchOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(255,140,0,0.04)",
    pointerEvents: "none",
    zIndex: 11,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "8px" },
  headerIcon: { color: "#ff8c00", fontSize: "15px" },
  headerTitle: { fontSize: "11px", letterSpacing: "3px", color: "#ff8c00", fontWeight: "700" },
  headerRight: { display: "flex", alignItems: "center", gap: "6px" },
  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    transition: "background 0.3s",
  },
  statusText: { fontSize: "10px", letterSpacing: "2px", color: "#4a7a4a" },
  divider: {
    height: "1px",
    background: "linear-gradient(to right, transparent, #1a3a1a 30%, #1a3a1a 70%, transparent)",
    margin: "10px 0",
  },
  subtitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "24px",
    padding: "6px 10px",
    background: "rgba(255,140,0,0.04)",
    borderLeft: "2px solid #ff8c00",
  },
  subtitleLabel: { fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" },
  subtitleSep: { color: "#1a3a1a", fontSize: "12px" },
  subtitleValue: { fontSize: "10px", letterSpacing: "3px", color: "#ff8c00" },
  arena: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px 0",
    gap: "20px",
    flex: 1,
  },
  idleContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  idleIcon: {
    fontSize: "36px",
    color: "#1a3a1a",
  },
  idleText: {
    fontSize: "10px",
    letterSpacing: "3px",
    color: "#1a4a1a",
  },
  keyDisplay: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "120px",
  },
  waitingDots: {
    display: "flex",
    gap: "8px",
    fontSize: "24px",
    color: "#1a4a1a",
  },
  dot: {
    display: "inline-block",
    animation: "dotPulse 1.2s ease-in-out infinite",
  },
  keySlot: {
    position: "relative",
    width: "100px",
    height: "100px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#080e08",
    border: "1px solid #1a2a1a",
    transition: "all 0.08s",
    overflow: "hidden",
  },
  keyIncoming: {
    opacity: 0.3,
    transform: "scale(0.85)",
    borderColor: "#ff8c00",
  },
  keyActive: {
    borderColor: "#ff8c00",
    boxShadow: "0 0 20px rgba(255,140,0,0.4), inset 0 0 16px rgba(255,140,0,0.08)",
  },
  keyHit: {
    borderColor: "#00ff88",
    boxShadow: "0 0 20px rgba(0,255,136,0.5), inset 0 0 16px rgba(0,255,136,0.1)",
    background: "rgba(0,255,136,0.05)",
  },
  keyMissed: {
    borderColor: "#ff3e3e",
    boxShadow: "0 0 16px rgba(255,62,62,0.4), inset 0 0 12px rgba(255,62,62,0.08)",
    background: "rgba(255,62,62,0.04)",
  },
  keyChar: {
    fontSize: "52px",
    fontWeight: "700",
    color: "#ff8c00",
    lineHeight: 1,
    letterSpacing: "-2px",
    textShadow: "0 0 12px rgba(255,140,0,0.6)",
  },
  keyTimer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "3px",
    background: "#0a1a0a",
  },
  keyTimerBar: {
    height: "100%",
    background: "#ff8c00",
    boxShadow: "0 0 6px rgba(255,140,0,0.8)",
  },
  keyCornerTL: {
    position: "absolute", top: "4px", left: "4px",
    width: "8px", height: "8px",
    borderTop: "1px solid #ff8c00", borderLeft: "1px solid #ff8c00",
  },
  keyCornerTR: {
    position: "absolute", top: "4px", right: "4px",
    width: "8px", height: "8px",
    borderTop: "1px solid #ff8c00", borderRight: "1px solid #ff8c00",
  },
  keyCornerBL: {
    position: "absolute", bottom: "8px", left: "4px",
    width: "8px", height: "8px",
    borderBottom: "1px solid #ff8c00", borderLeft: "1px solid #ff8c00",
  },
  keyCornerBR: {
    position: "absolute", bottom: "8px", right: "4px",
    width: "8px", height: "8px",
    borderBottom: "1px solid #ff8c00", borderRight: "1px solid #ff8c00",
  },
  progressSection: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTrack: {
    height: "2px",
    background: "#0a1a0a",
    border: "none",
    width: "100%",
  },
  progressFill: {
    height: "100%",
    background: "#00ff88",
    boxShadow: "0 0 6px rgba(0,255,136,0.6)",
    transition: "width 0.2s ease",
  },
  resultContent: {
    width: "100%",
  },
  resultBanner: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px 20px",
    background: "#060d06",
    border: "1px solid",
    borderRadius: "2px",
  },
  controls: {
    display: "flex",
    justifyContent: "center",
    padding: "4px 0",
  },
  btnPrimary: {
    background: "transparent",
    border: "1px solid #ff8c00",
    color: "#ff8c00",
    padding: "10px 28px",
    fontSize: "12px",
    letterSpacing: "3px",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderRadius: "2px",
  },
  btnSecondary: {
    background: "transparent",
    border: "1px solid #1a4a1a",
    color: "#4a7a4a",
    padding: "8px 20px",
    fontSize: "11px",
    letterSpacing: "2px",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    borderRadius: "2px",
  },
  hint: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
  },
  hintKey: {
    background: "#0a1a0a",
    border: "1px solid #2a4a2a",
    padding: "4px 12px",
    borderRadius: "2px",
    color: "#ff8c00",
    fontSize: "10px",
    letterSpacing: "2px",
  },
  footer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    marginTop: "14px",
  },
  footerText: { fontSize: "9px", letterSpacing: "1px", color: "#1a3a1a" },
  footerSep: { color: "#1a3a1a", fontSize: "10px" },
};