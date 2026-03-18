"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface LetterRouletteProps {
  word: string;
  onSuccess: () => void;
  onFailure: () => void;
  /** Vitesse de rotation en ms entre chaque changement de lettre (défaut: 80). Plus la valeur est faible, plus ça tourne vite. */
  speed?: number;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const WINDOW_SIZE = 5;

function getRandomChar() {
  return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
}

type ReelState = {
  letters: string[];
  spinning: boolean;
  locked: boolean;
  correct: boolean;
};

function makeIdleReels(length: number): ReelState[] {
  return Array.from({ length }, () => ({
    letters: Array.from({ length: WINDOW_SIZE }, () => "A"),
    spinning: false,
    locked: false,
    correct: false,
  }));
}

export default function LetterRoulette({ word, onSuccess, onFailure, speed = 80 }: LetterRouletteProps) {
  const wordUpper = word.toUpperCase();

  // Deterministic initial state — no Math.random() on first render to avoid SSR mismatch
  const [reels, setReels] = useState<ReelState[]>(() => makeIdleReels(wordUpper.length));
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "result">("idle");
  const [result, setResult] = useState<"success" | "failure" | null>(null);
  const [scanline, setScanline] = useState(0);

  const intervalsRef = useRef<(ReturnType<typeof setInterval> | null)[]>([]);
  const callbackFiredRef = useRef(false);
  const reelsRef = useRef(reels);
  reelsRef.current = reels;

  // Randomize letters only after mount to avoid SSR hydration mismatch
  useEffect(() => {
    setReels(
      wordUpper.split("").map(() => ({
        letters: Array.from({ length: WINDOW_SIZE }, getRandomChar),
        spinning: false,
        locked: false,
        correct: false,
      }))
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scanline animation
  useEffect(() => {
    const t = setInterval(() => setScanline((s) => (s + 1) % 100), 30);
    return () => clearInterval(t);
  }, []);

  const startReel = useCallback((index: number) => {
    const interval = setInterval(() => {
      setReels((prev) => {
        const next = [...prev];
        const reel = { ...next[index] };
        reel.letters = [...reel.letters.slice(1), getRandomChar()];
        next[index] = reel;
        return next;
      });
    }, speed);
    intervalsRef.current[index] = interval;
  }, [speed]);

  const handleStart = () => {
    callbackFiredRef.current = false;
    setPhase("playing");
    setActiveIndex(0);
    setReels(
      wordUpper.split("").map(() => ({
        letters: Array.from({ length: WINDOW_SIZE }, getRandomChar),
        spinning: true,
        locked: false,
        correct: false,
      }))
    );
    setTimeout(() => {
      wordUpper.split("").forEach((_, i) => startReel(i));
    }, 50);
  };

  const handleLock = useCallback(() => {
    if (phase !== "playing") return;
    const idx = activeIndex;
    if (reelsRef.current[idx].locked) return;

    const currentCenter = reelsRef.current[idx].letters[Math.floor(WINDOW_SIZE / 2)];
    const target = wordUpper[idx];
    const isCorrect = currentCenter === target;

    if (intervalsRef.current[idx]) {
      clearInterval(intervalsRef.current[idx]!);
      intervalsRef.current[idx] = null;
    }

    setReels((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], spinning: false, locked: true, correct: isCorrect };
      return next;
    });

    const nextIdx = idx + 1;
    if (nextIdx < wordUpper.length) {
      setActiveIndex(nextIdx);
    } else {
      // Read final state directly from ref — no setState callback to avoid double-fire
      setTimeout(() => {
        const finalCorrect = reelsRef.current.every((r) => r.correct);
        setResult(finalCorrect ? "success" : "failure");
        setPhase("result");
        // Guard against double-call (React Strict Mode double-invoke)
        if (!callbackFiredRef.current) {
          callbackFiredRef.current = true;
          if (finalCorrect) onSuccess();
          else onFailure();
        }
      }, 600);
    }
  }, [phase, activeIndex, wordUpper, onSuccess, onFailure]);

  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (phase !== "playing") return;
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        handleLock();
      }
    },
    [phase, handleLock]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  const handleReset = () => {
    callbackFiredRef.current = false;
    intervalsRef.current.forEach((iv) => iv && clearInterval(iv));
    intervalsRef.current = [];
    setPhase("idle");
    setResult(null);
    setActiveIndex(0);
    setReels(
      wordUpper.split("").map(() => ({
        letters: Array.from({ length: WINDOW_SIZE }, getRandomChar),
        spinning: false,
        locked: false,
        correct: false,
      }))
    );
  };

  return (
    <div style={styles.root}>
      <div
        style={{
          ...styles.scanline,
          backgroundImage: `linear-gradient(
            transparent ${scanline}%,
            rgba(0, 255, 136, 0.03) ${scanline}%,
            rgba(0, 255, 136, 0.03) ${scanline + 2}%,
            transparent ${scanline + 2}%
          )`,
        }}
      />

      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerIcon}>◈</span>
          <span style={styles.headerTitle}>CTOS ACCESS TERMINAL</span>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.statusDot} />
          <span style={styles.statusText}>
            {phase === "idle" ? "STANDBY" : phase === "playing" ? "ACTIVE" : result === "success" ? "GRANTED" : "DENIED"}
          </span>
        </div>
      </div>

      <div style={styles.divider} />

      <div style={styles.subtitle}>
        <span style={styles.subtitleLabel}>SEQUENCE LOCK</span>
        <span style={styles.subtitleSep}>//</span>
        <span style={styles.subtitleValue}>{wordUpper.split("").join(" · ")}</span>
      </div>

      <div style={styles.reelsContainer}>
        {reels.map((reel, i) => {
          const isActive = phase === "playing" && i === activeIndex && !reel.locked;

          return (
            <div key={i} style={styles.reelWrapper}>
              <div style={styles.reelIndex}>
                {reel.locked ? (
                  <span style={{ color: reel.correct ? "#00ff88" : "#ff3e3e" }}>
                    {reel.correct ? "✓" : "✗"}
                  </span>
                ) : (
                  <span style={{ color: isActive ? "#ff8c00" : "#444" }}>{String(i + 1).padStart(2, "0")}</span>
                )}
              </div>

              <div
                style={{
                  ...styles.reel,
                  borderColor: reel.locked
                    ? reel.correct ? "#00ff88" : "#ff3e3e"
                    : isActive ? "#ff8c00" : "#1a2a1a",
                  boxShadow: reel.locked
                    ? reel.correct
                      ? "0 0 12px rgba(0,255,136,0.4), inset 0 0 8px rgba(0,255,136,0.1)"
                      : "0 0 12px rgba(255,62,62,0.4), inset 0 0 8px rgba(255,62,62,0.1)"
                    : isActive
                    ? "0 0 16px rgba(255,140,0,0.5), inset 0 0 12px rgba(255,140,0,0.1)"
                    : "none",
                }}
              >
                <div style={styles.fadeTop} />

                {reel.letters.map((letter, li) => {
                  const isCenter = li === Math.floor(WINDOW_SIZE / 2);
                  const isTarget = letter === wordUpper[i];

                  return (
                    <div
                      key={li}
                      style={{
                        ...styles.reelLetter,
                        fontSize: isCenter ? "28px" : li === 1 || li === 3 ? "18px" : "12px",
                        opacity: isCenter ? 1 : li === 1 || li === 3 ? 0.5 : 0.15,
                        color: isTarget
                          ? "#ff3e3e"
                          : isCenter
                          ? reel.locked
                            ? reel.correct ? "#00ff88" : "#ff3e3e"
                            : "#c8ffd4"
                          : "#4a6a4a",
                        fontWeight: isCenter ? "700" : "400",
                        textShadow: isTarget
                          ? "0 0 8px rgba(255,62,62,0.8)"
                          : isCenter && !reel.locked
                          ? "0 0 4px rgba(200,255,212,0.4)"
                          : "none",
                        transform: `scaleY(${isCenter ? 1 : 0.85})`,
                        transition: "none",
                      }}
                    >
                      {letter}
                    </div>
                  );
                })}

                <div style={styles.fadeBottom} />
                <div style={styles.centerLineTop} />
                <div style={styles.centerLineBottom} />

                {reel.locked && (
                  <div
                    style={{
                      ...styles.lockOverlay,
                      background: reel.correct ? "rgba(0,255,136,0.05)" : "rgba(255,62,62,0.05)",
                    }}
                  />
                )}
              </div>

              {isActive && (
                <div style={styles.activeIndicator}>
                  <span style={styles.activeArrow}>▼</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={styles.divider} />

      <div style={styles.controls}>
        {phase === "idle" && (
          <button style={styles.btnPrimary} onClick={handleStart}>
            <span style={styles.btnIcon}>⬡</span> INITIATE HACK
          </button>
        )}

        {phase === "playing" && (
          <div style={styles.playingControls}>
            <div style={styles.hint}>
              <span style={styles.hintKey}>SPACE</span>
              <span style={styles.hintText}>or click to lock letter</span>
              <span style={styles.hintProgress}>{activeIndex}/{wordUpper.length}</span>
            </div>
            <button style={styles.btnLock} onClick={handleLock}>
              <span style={styles.btnIcon}>⬢</span> LOCK [{activeIndex + 1}]
            </button>
          </div>
        )}

        {phase === "result" && (
          <div style={styles.resultContainer}>
            <div
              style={{
                ...styles.resultBanner,
                borderColor: result === "success" ? "#00ff88" : "#ff3e3e",
                boxShadow: result === "success"
                  ? "0 0 24px rgba(0,255,136,0.3)"
                  : "0 0 24px rgba(255,62,62,0.3)",
              }}
            >
              <span style={{ ...styles.resultIcon, color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
                {result === "success" ? "◈" : "✕"}
              </span>
              <div style={styles.resultText}>
                <span style={{ ...styles.resultTitle, color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
                  {result === "success" ? "ACCESS GRANTED" : "ACCESS DENIED"}
                </span>
                <span style={styles.resultSub}>
                  {result === "success" ? "CTOS SEQUENCE VALIDATED" : "INTRUSION COUNTERMEASURES ENGAGED"}
                </span>
              </div>
            </div>
            <button style={styles.btnSecondary} onClick={handleReset}>
              <span style={styles.btnIcon}>↺</span> REINITIALIZE
            </button>
          </div>
        )}
      </div>

      <div style={styles.footer}>
        <span style={styles.footerText}>DEDSEC OPERATIVE TOOL v3.1.4</span>
        <span style={styles.footerSep}>·</span>
        <span style={styles.footerText}>ALBION SYSTEMS OVERRIDE</span>
      </div>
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
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "8px" },
  headerIcon: { color: "#00ff88", fontSize: "16px" },
  headerTitle: { fontSize: "11px", letterSpacing: "3px", color: "#00ff88", fontWeight: "700" },
  headerRight: { display: "flex", alignItems: "center", gap: "6px" },
  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#00ff88",
    boxShadow: "0 0 6px #00ff88",
  },
  statusText: { fontSize: "10px", letterSpacing: "2px", color: "#4a7a4a" },
  divider: {
    height: "1px",
    background: "linear-gradient(to right, transparent, #1a4a1a 30%, #1a4a1a 70%, transparent)",
    margin: "10px 0",
  },
  subtitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "24px",
    padding: "6px 10px",
    background: "rgba(0,255,136,0.04)",
    borderLeft: "2px solid #00ff88",
  },
  subtitleLabel: { fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" },
  subtitleSep: { color: "#1a4a1a", fontSize: "12px" },
  subtitleValue: { fontSize: "12px", letterSpacing: "4px", color: "#ff8c00" },
  reelsContainer: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    flex: 1,
    marginBottom: "24px",
  },
  reelWrapper: { display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" },
  reelIndex: { fontSize: "9px", letterSpacing: "1px", height: "14px" },
  reel: {
    position: "relative",
    width: "52px",
    height: "140px",
    background: "#080e08",
    border: "1px solid #1a2a1a",
    borderRadius: "2px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    cursor: "pointer",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  reelLetter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "28px",
    flexShrink: 0,
    letterSpacing: "0",
  },
  fadeTop: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    height: "40px",
    background: "linear-gradient(to bottom, #080e08, transparent)",
    zIndex: 2,
    pointerEvents: "none",
  },
  fadeBottom: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    height: "40px",
    background: "linear-gradient(to top, #080e08, transparent)",
    zIndex: 2,
    pointerEvents: "none",
  },
  centerLineTop: {
    position: "absolute",
    top: "calc(50% - 16px)",
    left: "4px", right: "4px",
    height: "1px",
    background: "rgba(0,255,136,0.2)",
    zIndex: 3,
    pointerEvents: "none",
  },
  centerLineBottom: {
    position: "absolute",
    top: "calc(50% + 14px)",
    left: "4px", right: "4px",
    height: "1px",
    background: "rgba(0,255,136,0.2)",
    zIndex: 3,
    pointerEvents: "none",
  },
  lockOverlay: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" },
  activeIndicator: { height: "14px", display: "flex", alignItems: "center", justifyContent: "center" },
  activeArrow: { color: "#ff8c00", fontSize: "10px" },
  controls: { display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" },
  btnPrimary: {
    background: "transparent",
    border: "1px solid #00ff88",
    color: "#00ff88",
    padding: "10px 28px",
    fontSize: "12px",
    letterSpacing: "3px",
    cursor: "pointer",
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.15s",
    borderRadius: "2px",
  },
  btnLock: {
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
    transition: "all 0.15s",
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
  btnIcon: { fontSize: "14px" },
  playingControls: { display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", width: "100%" },
  hint: { display: "flex", alignItems: "center", gap: "8px", fontSize: "10px", color: "#4a6a4a" },
  hintKey: {
    background: "#0a1a0a",
    border: "1px solid #2a4a2a",
    padding: "2px 6px",
    borderRadius: "2px",
    color: "#c8ffd4",
    fontSize: "9px",
    letterSpacing: "1px",
  },
  hintText: { letterSpacing: "1px" },
  hintProgress: { marginLeft: "auto", color: "#ff8c00", letterSpacing: "1px" },
  resultContainer: { display: "flex", flexDirection: "column", alignItems: "center", gap: "14px", width: "100%" },
  resultBanner: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    width: "100%",
    padding: "14px 18px",
    background: "#060d06",
    border: "1px solid",
    borderRadius: "2px",
  },
  resultIcon: { fontSize: "28px", lineHeight: 1 },
  resultText: { display: "flex", flexDirection: "column", gap: "3px" },
  resultTitle: { fontSize: "14px", letterSpacing: "3px", fontWeight: "700" },
  resultSub: { fontSize: "9px", letterSpacing: "2px", color: "#4a6a4a" },
  footer: { display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "14px" },
  footerText: { fontSize: "9px", letterSpacing: "1px", color: "#1a3a1a" },
  footerSep: { color: "#1a3a1a", fontSize: "10px" },
};