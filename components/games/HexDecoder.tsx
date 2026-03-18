"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface HexDecoderProps {
  cols?: number;
  rows?: number;
  sequenceCount?: number;
  sequenceLength?: number;
  timeLimit?: number;
  onSuccess: () => void;
  onFailure: () => void;
}

const HEX_VALUES = ["BD", "1C", "55", "E9", "7A", "FF", "3D", "A4", "0B", "C2", "6E", "88"];

function randomHex() {
  return HEX_VALUES[Math.floor(Math.random() * HEX_VALUES.length)];
}

type Cell = {
  value: string;
  row: number;
  col: number;
  selected: boolean;
  used: boolean;
};

type Sequence = { values: string[]; completed: boolean };
type Phase = "idle" | "tutorial" | "playing" | "result";
type SelectionMode = "row" | "col";

const TUTORIAL_STEPS = [
  {
    title: "LA GRILLE",
    body: "La grille contient des valeurs hexadécimales. Ton but : cliquer les bonnes cases pour reconstituer les séquences cibles (à droite).",
    highlight: "grid",
  },
  {
    title: "MODE ROW →",
    body: "Au premier tour, tu dois choisir une case sur la LIGNE 1 (surlignée en orange). Clique n'importe quelle case de cette ligne.",
    highlight: "row",
  },
  {
    title: "MODE COL ↓",
    body: "Après ton clic, le mode passe en COL. Tu dois maintenant rester dans la COLONNE de la case que tu viens de choisir.",
    highlight: "col",
  },
  {
    title: "LE BUFFER",
    body: "Chaque case cliquée s'ajoute au BUFFER en bas. Si les dernières valeurs du buffer correspondent à une séquence cible → elle est validée !",
    highlight: "buffer",
  },
  {
    title: "L'OBJECTIF",
    body: "Valide TOUTES les séquences avant que le timer arrive à zéro. Planifie ton chemin à l'avance — tu ne peux pas revenir en arrière !",
    highlight: "sequences",
  },
];

// Build a guaranteed-solvable grid by generating a valid ROW/COL path first,
// then placing sequence values along that path, then filling the rest with noise.
function buildSolvableGrid(
  rows: number,
  cols: number,
  sequences: Sequence[]
): { grid: Cell[][]; solutionPath: { r: number; c: number }[] } {
  const totalValues = sequences.reduce((acc, s) => acc + s.values.length, 0);

  // Generate a valid alternating ROW/COL path of at least totalValues steps.
  // First move is always in row 0 (free choice of col), then alternates.
  function buildPath(): { r: number; c: number }[] {
    const path: { r: number; c: number }[] = [];
    const used = new Set<string>();

    // Start: pick random cell in row 0
    const startCol = Math.floor(Math.random() * cols);
    path.push({ r: 0, c: startCol });
    used.add(`0,${startCol}`);

    let mode: "row" | "col" = "col"; // after first pick (row 0), next is col
    let lockedLine = startCol; // locked to this col next

    while (path.length < totalValues) {
      const last = path[path.length - 1];
      // Collect candidates in the locked line, not yet used
      const candidates: { r: number; c: number }[] = [];
      if (mode === "col") {
        for (let r = 0; r < rows; r++) {
          if (!used.has(`${r},${lockedLine}`)) candidates.push({ r, c: lockedLine });
        }
      } else {
        for (let c = 0; c < cols; c++) {
          if (!used.has(`${last.r},${c}`)) candidates.push({ r: last.r, c });
        }
      }

      if (candidates.length === 0) {
        // Dead end — restart
        return [];
      }

      const next = candidates[Math.floor(Math.random() * candidates.length)];
      path.push(next);
      used.add(`${next.r},${next.c}`);

      // Switch mode and update locked line
      if (mode === "col") {
        mode = "row";
        lockedLine = next.r;
      } else {
        mode = "col";
        lockedLine = next.c;
      }
    }

    return path;
  }

  // Retry until we get a valid path (usually succeeds on first try)
  let path: { r: number; c: number }[] = [];
  for (let attempt = 0; attempt < 100; attempt++) {
    path = buildPath();
    if (path.length >= totalValues) break;
  }

  // Build empty grid
  const grid: Cell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      value: randomHex(), row: r, col: c, selected: false, used: false,
    }))
  );

  // Place all sequence values along the solution path in order
  let pathIdx = 0;
  sequences.forEach((seq) => {
    seq.values.forEach((v) => {
      const { r, c } = path[pathIdx++];
      grid[r][c].value = v;
    });
  });

  return { grid, solutionPath: path };
}

function buildSequences(count: number, length: number): Sequence[] {
  return Array.from({ length: count }, () => ({
    values: Array.from({ length }, randomHex),
    completed: false,
  }));
}

// Wrapper kept for call-site compatibility
function buildGrid(rows: number, cols: number, sequences: Sequence[]): Cell[][] {
  return buildSolvableGrid(rows, cols, sequences).grid;
}

export default function HexDecoder({
  cols = 5, rows = 4, sequenceCount = 3, sequenceLength = 3, timeLimit = 60,
  onSuccess, onFailure,
}: HexDecoderProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [tutorialStep, setTutorialStep] = useState(0);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);
  const [selectionPath, setSelectionPath] = useState<{ r: number; c: number }[]>([]);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("row");
  const [lockedLine, setLockedLine] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [result, setResult] = useState<"success" | "failure" | null>(null);
  const [scanline, setScanline] = useState(0);
  const [bufferValues, setBufferValues] = useState<string[]>([]);

  const callbackFiredRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const t = setInterval(() => setScanline((s) => (s + 1) % 100), 25);
    return () => clearInterval(t);
  }, []);

  const endGame = useCallback((win: boolean) => {
    if (callbackFiredRef.current) return;
    callbackFiredRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    setResult(win ? "success" : "failure");
    setPhase("result");
    if (win) onSuccess(); else onFailure();
  }, [onSuccess, onFailure]);

  useEffect(() => {
    if (phase !== "playing") return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { endGame(false); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, endGame]);

  const startGame = () => {
    callbackFiredRef.current = false;
    const seqs = buildSequences(sequenceCount, sequenceLength);
    const g = buildGrid(rows, cols, seqs);
    setSequences(seqs);
    setGrid(g);
    setSelectionPath([]);
    setSelectionMode("row");
    setLockedLine(null);
    setTimeLeft(timeLimit);
    setResult(null);
    setBufferValues([]);
    setPhase("playing");
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    callbackFiredRef.current = false;
    setPhase("idle");
    setResult(null);
    setGrid([]);
    setSequences([]);
    setSelectionPath([]);
    setBufferValues([]);
  };

  const handleCellClick = useCallback((r: number, c: number) => {
    if (phase !== "playing") return;
    const targetRow = lockedLine !== null ? lockedLine : 0;
    if (selectionMode === "row" && r !== targetRow) return;
    if (selectionMode === "col" && lockedLine !== null && c !== lockedLine) return;
    if (grid[r][c].used) return;
    if (selectionPath.some((p) => p.r === r && p.c === c)) return;

    const cellValue = grid[r][c].value;
    const newBuffer = [...bufferValues, cellValue];
    const newPath = [...selectionPath, { r, c }];
    setBufferValues(newBuffer);
    setSelectionPath(newPath);
    setGrid((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      next[r][c].selected = true;
      return next;
    });

    let newSequences = sequences.map((seq) => ({ ...seq }));
    let completedAny = false;
    newSequences = newSequences.map((seq) => {
      if (seq.completed) return seq;
      const tail = newBuffer.slice(-seq.values.length).join(",");
      if (tail === seq.values.join(",")) { completedAny = true; return { ...seq, completed: true }; }
      return seq;
    });

    if (completedAny) {
      setSequences(newSequences);
      setGrid((prev) => {
        const next = prev.map((row) => row.map((cell) => ({ ...cell })));
        newPath.slice(-sequenceLength).forEach(({ r: ur, c: uc }) => {
          next[ur][uc].used = true;
          next[ur][uc].selected = false;
        });
        return next;
      });
      if (newSequences.every((s) => s.completed)) {
        setTimeout(() => endGame(true), 400);
        return;
      }
    }

    const nextMode: SelectionMode = selectionMode === "row" ? "col" : "row";
    setSelectionMode(nextMode);
    setLockedLine(selectionMode === "row" ? c : r);
  }, [phase, selectionMode, lockedLine, grid, selectionPath, bufferValues, sequences, sequenceLength, endGame]);

  const isClickable = (r: number, c: number) => {
    if (phase !== "playing") return false;
    if (grid[r]?.[c]?.used) return false;
    if (selectionPath.some((p) => p.r === r && p.c === c)) return false;
    if (selectionMode === "row") {
      const targetRow = lockedLine !== null ? lockedLine : 0;
      return r === targetRow;
    } else {
      return lockedLine !== null ? c === lockedLine : true;
    }
  };

  const timerPct = (timeLeft / timeLimit) * 100;
  const timerColor = timerPct > 50 ? "#00ff88" : timerPct > 20 ? "#ff8c00" : "#ff3e3e";
  const currentStep = TUTORIAL_STEPS[tutorialStep];

  // Which row/col is highlighted in tutorial
  const tutHighlightRow = currentStep?.highlight === "row" ? 0 : null;
  const tutHighlightCol = currentStep?.highlight === "col" ? 2 : null;

  return (
    <div style={styles.root}>
      <div style={{
        ...styles.scanline,
        backgroundImage: `linear-gradient(transparent ${scanline}%, rgba(0,255,136,0.025) ${scanline}%, rgba(0,255,136,0.025) ${scanline + 2}%, transparent ${scanline + 2}%)`,
      }} />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={{ color: "#00ff88", fontSize: "14px" }}>⬡</span>
          <span style={styles.headerTitle}>HEX DECODER</span>
        </div>
        <div style={styles.headerRight}>
          <span style={{ ...styles.statusDot, background: phase === "playing" ? "#00ff88" : phase === "result" && result === "success" ? "#00ff88" : phase === "result" ? "#ff3e3e" : "#2a4a2a" }} />
          <span style={styles.statusText}>
            {phase === "idle" ? "STANDBY" : phase === "tutorial" ? "TUTORIAL" : phase === "playing" ? "BREACHING" : result === "success" ? "DECODED" : "FAILED"}
          </span>
        </div>
      </div>

      <div style={styles.divider} />

      <div style={styles.subtitle}>
        <span style={styles.subtitleLabel}>BREACH PROTOCOL</span>
        <span style={styles.subtitleSep}>//</span>
        <span style={styles.subtitleValue}>MATCH ALL SEQUENCES</span>
      </div>

      {/* IDLE */}
      {phase === "idle" && (
        <div style={styles.idleContent}>
          <div style={styles.idleGrid}>
            {Array.from({ length: 4 }).map((_, r) => (
              <div key={r} style={styles.idleRow}>
                {Array.from({ length: 5 }).map((_, c) => (
                  <div key={c} style={styles.idleCell}>{HEX_VALUES[(r * 5 + c) % HEX_VALUES.length]}</div>
                ))}
              </div>
            ))}
          </div>
          <div style={styles.idleOverlay}>
            <span style={styles.idleText}>AWAITING BREACH INITIATION</span>
          </div>
        </div>
      )}

      {/* TUTORIAL */}
      {phase === "tutorial" && (
        <div style={styles.tutorialLayout}>
          {/* Step indicator */}
          <div style={styles.tutSteps}>
            {TUTORIAL_STEPS.map((_, i) => (
              <div key={i} style={{
                ...styles.tutStepDot,
                background: i === tutorialStep ? "#00ff88" : i < tutorialStep ? "#00ff8844" : "#1a3a1a",
                boxShadow: i === tutorialStep ? "0 0 6px #00ff88" : "none",
              }} />
            ))}
          </div>

          {/* Explanation card */}
          <div style={styles.tutCard}>
            <div style={styles.tutCardHeader}>
              <span style={styles.tutStepNum}>{String(tutorialStep + 1).padStart(2, "0")}/{TUTORIAL_STEPS.length}</span>
              <span style={styles.tutTitle}>{currentStep.title}</span>
            </div>
            <p style={styles.tutBody}>{currentStep.body}</p>
          </div>

          {/* Visual demo grid */}
          <div style={styles.tutDemoLayout}>
            <div style={styles.tutDemoLeft}>
              <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a", marginBottom: "6px" }}>
                DEMO GRID
              </div>
              <div style={styles.gridWrapper}>
                <div style={styles.colHeaders}>
                  <div style={styles.rowHeaderSpacer} />
                  {Array.from({ length: 4 }).map((_, c) => (
                    <div key={c} style={{
                      ...styles.lineHeader,
                      color: tutHighlightCol === c || currentStep.highlight === "col" && c === 2 ? "#ff8c00" : "#1a4a1a",
                    }}>
                      {String.fromCharCode(65 + c)}
                    </div>
                  ))}
                </div>
                {Array.from({ length: 3 }).map((_, r) => (
                  <div key={r} style={styles.gridRow}>
                    <div style={{
                      ...styles.lineHeader,
                      color: tutHighlightRow === r || (currentStep.highlight === "row" && r === 0) ? "#ff8c00" : "#1a4a1a",
                    }}>{r + 1}</div>
                    {Array.from({ length: 4 }).map((_, c) => {
                      const val = HEX_VALUES[(r * 4 + c) % HEX_VALUES.length];
                      const isRowHL = currentStep.highlight === "row" && r === 0;
                      const isColHL = currentStep.highlight === "col" && c === 2;
                      const isBufferHL = currentStep.highlight === "buffer" && r === 0 && c <= 1;
                      const isSeqHL = currentStep.highlight === "sequences" && ((r === 0 && c === 0) || (r === 1 && c === 2));
                      const isGridHL = currentStep.highlight === "grid";
                      return (
                        <div key={c} style={{
                          ...styles.cell,
                          width: "44px", height: "32px", fontSize: "11px",
                          borderColor: isRowHL || isColHL ? "#ff8c00" : isBufferHL ? "#00ff88" : isSeqHL ? "#ff3e3e" : "#0e1e0e",
                          background: isRowHL ? "rgba(255,140,0,0.08)" : isColHL ? "rgba(255,140,0,0.08)" : isBufferHL ? "rgba(0,255,136,0.08)" : isSeqHL ? "rgba(255,62,62,0.06)" : "#080e08",
                          color: isRowHL || isColHL ? "#ff8c00" : isBufferHL ? "#00ff88" : isSeqHL ? "#ff6666" : "#2a5a2a",
                          boxShadow: isRowHL || isColHL ? "0 0 6px rgba(255,140,0,0.3)" : "none",
                          cursor: "default",
                        }}>
                          {val}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Demo arrows */}
              {currentStep.highlight === "row" && (
                <div style={styles.tutArrow}>→ clique une case sur cette ligne</div>
              )}
              {currentStep.highlight === "col" && (
                <div style={styles.tutArrow}>↓ reste dans cette colonne</div>
              )}
            </div>

            {/* Right side demo */}
            <div style={styles.tutDemoRight}>
              {(currentStep.highlight === "sequences" || currentStep.highlight === "buffer") && (
                <>
                  <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a", marginBottom: "6px" }}>SÉQUENCES</div>
                  {[["BD", "1C"], ["55", "E9", "A4"]].map((seq, si) => (
                    <div key={si} style={{ ...styles.seqBlock, marginBottom: "6px", borderColor: si === 0 && currentStep.highlight === "sequences" ? "#00ff88" : "#1a3a1a", background: si === 0 && currentStep.highlight === "sequences" ? "rgba(0,255,136,0.04)" : "transparent" }}>
                      <div style={{ fontSize: "9px", color: "#4a7a4a", marginBottom: "4px" }}>SEQ-{si + 1} {si === 0 && currentStep.highlight === "sequences" ? "✓" : ""}</div>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {seq.map((v, vi) => (
                          <div key={vi} style={{ ...styles.seqValue, fontSize: "10px", color: si === 0 && currentStep.highlight === "sequences" ? "#00ff8866" : "#c8ffd4", textDecoration: si === 0 && currentStep.highlight === "sequences" ? "line-through" : "none" }}>{v}</div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {currentStep.highlight === "buffer" && (
                    <div style={{ marginTop: "8px" }}>
                      <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a", marginBottom: "6px" }}>BUFFER</div>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {["BD", "1C", "··", "··"].map((v, i) => (
                          <div key={i} style={{
                            ...styles.bufferSlot,
                            width: "32px", height: "22px", fontSize: "9px",
                            borderColor: i < 2 ? "#00ff88" : "#0e1e0e",
                            color: i < 2 ? "#00ff88" : "#1a3a1a",
                            background: i < 2 ? "rgba(0,255,136,0.06)" : "transparent",
                          }}>{v}</div>
                        ))}
                      </div>
                      <div style={{ fontSize: "9px", color: "#00ff8888", marginTop: "4px", letterSpacing: "1px" }}>→ SEQ-1 validée !</div>
                    </div>
                  )}
                </>
              )}

              {currentStep.highlight === "grid" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" }}>SÉQUENCES CIBLES</div>
                  {[["BD", "1C"], ["55", "A4"]].map((seq, si) => (
                    <div key={si} style={{ ...styles.seqBlock, borderColor: "#1a3a1a" }}>
                      <div style={{ fontSize: "9px", color: "#4a7a4a", marginBottom: "4px" }}>SEQ-{si + 1}</div>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {seq.map((v, vi) => (
                          <div key={vi} style={{ ...styles.seqValue, fontSize: "10px", color: "#c8ffd4" }}>{v}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PLAYING */}
      {phase === "playing" && (
        <div style={styles.playingLayout}>
          <div style={styles.leftPanel}>
            <div style={styles.timerRow}>
              <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" }}>T-MINUS</span>
              <span style={{ fontSize: "11px", letterSpacing: "1px", color: timerColor, fontWeight: "700", minWidth: "28px", textAlign: "right" }}>{timeLeft}s</span>
            </div>
            <div style={styles.timerTrack}>
              <div style={{ ...styles.timerFill, width: `${timerPct}%`, background: timerColor, boxShadow: `0 0 6px ${timerColor}88` }} />
            </div>

            <div style={styles.modeRow}>
              <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" }}>SELECT</span>
              <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#ff8c00", fontWeight: "700" }}>
                {selectionMode === "row" ? "ROW →" : "COL ↓"}
              </span>
            </div>

            {/* Mode hint */}
            <div style={styles.modeHint}>
              {selectionMode === "row" ? (
                <span>Clique une case sur la <span style={{ color: "#ff8c00" }}>ligne {(lockedLine ?? 0) + 1}</span></span>
              ) : (
                <span>Clique une case sur la <span style={{ color: "#ff8c00" }}>colonne {String.fromCharCode(65 + (lockedLine ?? 0))}</span></span>
              )}
            </div>

            <div style={styles.gridWrapper}>
              <div style={styles.colHeaders}>
                <div style={styles.rowHeaderSpacer} />
                {Array.from({ length: cols }).map((_, c) => (
                  <div key={c} style={{
                    ...styles.lineHeader,
                    color: selectionMode === "col" && lockedLine === c ? "#ff8c00" : "#1a4a1a",
                    background: selectionMode === "col" && lockedLine === c ? "rgba(255,140,0,0.06)" : "transparent",
                  }}>
                    {String.fromCharCode(65 + c)}
                  </div>
                ))}
              </div>

              {grid.map((row, r) => {
                const isActiveRow = selectionMode === "row" && (lockedLine === r || (lockedLine === null && r === 0));
                return (
                  <div key={r} style={{ ...styles.gridRow, background: isActiveRow ? "rgba(255,140,0,0.03)" : "transparent" }}>
                    <div style={{
                      ...styles.lineHeader,
                      color: isActiveRow ? "#ff8c00" : "#1a4a1a",
                      background: isActiveRow ? "rgba(255,140,0,0.06)" : "transparent",
                    }}>{r + 1}</div>
                    {row.map((cell, c) => {
                      const clickable = isClickable(r, c);
                      const isSelected = selectionPath.some((p) => p.r === r && p.c === c);
                      const selIdx = selectionPath.findIndex((p) => p.r === r && p.c === c);
                      const isActiveCol = selectionMode === "col" && lockedLine === c;

                      return (
                        <div
                          key={c}
                          onClick={() => handleCellClick(r, c)}
                          style={{
                            ...styles.cell,
                            cursor: clickable ? "pointer" : "default",
                            background: cell.used ? "rgba(0,255,136,0.06)" : isSelected ? "rgba(255,140,0,0.12)" : clickable ? "rgba(255,140,0,0.06)" : "#080e08",
                            borderColor: cell.used ? "#00ff8840" : isSelected ? "#ff8c00" : clickable ? "#ff8c0077" : isActiveCol ? "#ff8c0022" : "#0e1e0e",
                            color: cell.used ? "#00ff8866" : isSelected ? "#ff8c00" : clickable ? "#e8ffd4" : "#2a4a2a",
                            boxShadow: clickable && !isSelected ? "0 0 6px rgba(255,140,0,0.2)" : isSelected ? "0 0 8px rgba(255,140,0,0.35)" : "none",
                            transform: clickable && !isSelected ? "scale(1.02)" : "scale(1)",
                          }}
                        >
                          {cell.value}
                          {isSelected && selIdx >= 0 && (
                            <span style={styles.selIdx}>{selIdx + 1}</span>
                          )}
                          {/* Arrow indicator on clickable cells */}
                          {clickable && !isSelected && (
                            <span style={styles.clickArrow}>
                              {selectionMode === "row" ? "→" : "↓"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Buffer */}
            <div style={styles.bufferSection}>
              <span style={styles.bufferLabel}>BUFFER</span>
              <div style={styles.bufferSlots}>
                {Array.from({ length: sequenceLength * sequenceCount }).map((_, i) => (
                  <div key={i} style={{
                    ...styles.bufferSlot,
                    borderColor: bufferValues[i] ? "#ff8c00" : "#0e1e0e",
                    color: bufferValues[i] ? "#ff8c00" : "#1a3a1a",
                    background: bufferValues[i] ? "rgba(255,140,0,0.05)" : "transparent",
                  }}>
                    {bufferValues[i] || "··"}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.rightPanel}>
            <div style={styles.seqTitle}>TARGETS</div>
            {sequences.map((seq, si) => (
              <div key={si} style={{
                ...styles.seqBlock,
                borderColor: seq.completed ? "#00ff88" : "#1a3a1a",
                background: seq.completed ? "rgba(0,255,136,0.04)" : "transparent",
              }}>
                <div style={styles.seqHeader}>
                  <span style={{ fontSize: "9px", letterSpacing: "1px", color: seq.completed ? "#00ff88" : "#4a7a4a" }}>SEQ-{si + 1}</span>
                  {seq.completed && <span style={{ color: "#00ff88", fontSize: "11px" }}>✓</span>}
                </div>
                <div style={styles.seqValues}>
                  {seq.values.map((v, vi) => {
                    const bufTail = bufferValues.slice(-seq.values.length);
                    const matchedSoFar = !seq.completed && bufTail.length > 0 && seq.values.slice(0, bufTail.length).join(",") === bufTail.join(",");
                    const isMatched = matchedSoFar && vi < bufTail.length;
                    return (
                      <div key={vi} style={{
                        ...styles.seqValue,
                        color: seq.completed ? "#00ff8888" : isMatched ? "#ff8c00" : "#c8ffd4",
                        borderColor: seq.completed ? "#00ff8830" : isMatched ? "#ff8c00" : "#1a3a1a",
                        background: isMatched ? "rgba(255,140,0,0.08)" : "transparent",
                        textDecoration: seq.completed ? "line-through" : "none",
                      }}>{v}</div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESULT */}
      {phase === "result" && (
        <div style={{ marginBottom: "8px" }}>
          <div style={{
            ...styles.resultBanner,
            borderColor: result === "success" ? "#00ff88" : "#ff3e3e",
            boxShadow: result === "success" ? "0 0 24px rgba(0,255,136,0.25)" : "0 0 24px rgba(255,62,62,0.25)",
          }}>
            <span style={{ fontSize: "32px", color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
              {result === "success" ? "◈" : "✕"}
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "14px", letterSpacing: "3px", fontWeight: "700", color: result === "success" ? "#00ff88" : "#ff3e3e" }}>
                {result === "success" ? "BREACH COMPLETE" : "BREACH FAILED"}
              </span>
              <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#4a6a4a" }}>
                {result === "success"
                  ? `ALL ${sequenceCount} SEQUENCES DECODED`
                  : `${sequences.filter((s) => s.completed).length}/${sequenceCount} SEQUENCES DECODED`}
              </span>
            </div>
          </div>
        </div>
      )}

      <div style={styles.divider} />

      {/* Controls */}
      <div style={styles.controls}>
        {phase === "idle" && (
          <div style={styles.idleButtons}>
            <button style={styles.btnPrimary} onClick={startGame}>
              <span>⬡</span> INITIATE BREACH
            </button>
            <button style={styles.btnOutline} onClick={() => { setTutorialStep(0); setPhase("tutorial"); }}>
              <span>?</span> TUTORIAL
            </button>
          </div>
        )}
        {phase === "tutorial" && (
          <div style={styles.tutButtons}>
            <button
              style={{ ...styles.btnSecondary, opacity: tutorialStep === 0 ? 0.3 : 1 }}
              onClick={() => setTutorialStep((s) => Math.max(0, s - 1))}
              disabled={tutorialStep === 0}
            >
              ← PRÉCÉDENT
            </button>
            {tutorialStep < TUTORIAL_STEPS.length - 1 ? (
              <button style={styles.btnOutline} onClick={() => setTutorialStep((s) => s + 1)}>
                SUIVANT →
              </button>
            ) : (
              <button style={styles.btnPrimary} onClick={() => { setPhase("idle"); }}>
                ⬡ COMPRIS !
              </button>
            )}
          </div>
        )}
        {phase === "result" && (
          <div style={styles.idleButtons}>
            <button style={styles.btnPrimary} onClick={startGame}>
              <span>⬡</span> REJOUER
            </button>
            <button style={styles.btnSecondary} onClick={handleReset}>
              <span>↺</span> MENU
            </button>
          </div>
        )}
        {phase === "playing" && (
          <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#2a4a2a" }}>
            CLICK CELLS TO BUILD SEQUENCES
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
    position: "relative", background: "#060d06", border: "1px solid #1a3a1a",
    width: "100%", height: "100%", boxSizing: "border-box",
    padding: "20px 24px",
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    color: "#c8ffd4", overflow: "hidden", userSelect: "none",
    display: "flex", flexDirection: "column",
  },
  scanline: { position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  headerLeft: { display: "flex", alignItems: "center", gap: "8px" },
  headerTitle: { fontSize: "11px", letterSpacing: "3px", color: "#00ff88", fontWeight: "700" },
  headerRight: { display: "flex", alignItems: "center", gap: "6px" },
  statusDot: { width: "6px", height: "6px", borderRadius: "50%", transition: "background 0.3s" },
  statusText: { fontSize: "10px", letterSpacing: "2px", color: "#4a7a4a" },
  divider: { height: "1px", background: "linear-gradient(to right, transparent, #1a4a1a 30%, #1a4a1a 70%, transparent)", margin: "10px 0" },
  subtitle: { display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px", padding: "6px 10px", background: "rgba(0,255,136,0.04)", borderLeft: "2px solid #00ff88" },
  subtitleLabel: { fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a" },
  subtitleSep: { color: "#1a4a1a", fontSize: "12px" },
  subtitleValue: { fontSize: "10px", letterSpacing: "3px", color: "#00ff88" },
  idleContent: { position: "relative", marginBottom: "20px", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" },
  idleGrid: { display: "flex", flexDirection: "column", gap: "4px", opacity: 0.15 },
  idleRow: { display: "flex", gap: "4px" },
  idleCell: { width: "52px", height: "36px", border: "1px solid #1a4a1a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#4a7a4a" },
  idleOverlay: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" },
  idleText: { fontSize: "10px", letterSpacing: "3px", color: "#2a5a2a" },
  // Tutorial
  tutorialLayout: { display: "flex", flexDirection: "column", gap: "14px", marginBottom: "8px", flex: 1, minHeight: 0, overflowY: "auto" },
  tutSteps: { display: "flex", gap: "8px", justifyContent: "center" },
  tutStepDot: { width: "8px", height: "8px", borderRadius: "50%", transition: "all 0.2s" },
  tutCard: { border: "1px solid #1a4a1a", padding: "14px 16px", background: "rgba(0,255,136,0.03)" },
  tutCardHeader: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" },
  tutStepNum: { fontSize: "9px", color: "#4a7a4a", letterSpacing: "1px" },
  tutTitle: { fontSize: "12px", letterSpacing: "3px", color: "#00ff88", fontWeight: "700" },
  tutBody: { fontSize: "11px", lineHeight: "1.8", color: "#8abf8a", letterSpacing: "0.5px", margin: 0 },
  tutDemoLayout: { display: "flex", gap: "16px", alignItems: "flex-start" },
  tutDemoLeft: { flex: 1 },
  tutDemoRight: { width: "130px", flexShrink: 0 },
  tutArrow: { marginTop: "6px", fontSize: "9px", letterSpacing: "1px", color: "#ff8c00" },
  // Playing
  playingLayout: { display: "flex", gap: "20px", marginBottom: "8px", alignItems: "flex-start", flex: 1, minHeight: 0 },
  leftPanel: { flex: 1, display: "flex", flexDirection: "column", gap: "8px", minHeight: 0, overflowY: "auto" },
  rightPanel: { width: "120px", display: "flex", flexDirection: "column", gap: "8px", flexShrink: 0 },
  timerRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  timerTrack: { height: "2px", background: "#0a1a0a", width: "100%" },
  timerFill: { height: "100%", transition: "width 0.9s linear, background 0.5s" },
  modeRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 6px", background: "rgba(255,140,0,0.04)", border: "1px solid #1a2a1a" },
  modeHint: { fontSize: "10px", letterSpacing: "1px", color: "#4a7a4a", padding: "2px 0" },
  gridWrapper: { display: "flex", flexDirection: "column", gap: "3px" },
  colHeaders: { display: "flex", gap: "3px", marginBottom: "2px" },
  rowHeaderSpacer: { width: "18px", flexShrink: 0 },
  lineHeader: { width: "52px", textAlign: "center", fontSize: "9px", letterSpacing: "1px", flexShrink: 0, transition: "color 0.15s", padding: "2px 0" },
  gridRow: { display: "flex", gap: "3px", alignItems: "center", transition: "background 0.15s" },
  cell: {
    position: "relative", width: "52px", height: "36px", border: "1px solid",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "12px", fontWeight: "700", letterSpacing: "1px", flexShrink: 0, transition: "all 0.1s",
  },
  selIdx: { position: "absolute", top: "1px", right: "3px", fontSize: "8px", color: "#ff8c0088", lineHeight: 1 },
  clickArrow: { position: "absolute", bottom: "1px", right: "3px", fontSize: "8px", color: "#ff8c0066", lineHeight: 1 },
  bufferSection: { display: "flex", alignItems: "center", gap: "8px", padding: "6px 8px", background: "#080e08", border: "1px solid #0e1e0e" },
  bufferLabel: { fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a", flexShrink: 0 },
  bufferSlots: { display: "flex", gap: "4px", flexWrap: "wrap" },
  bufferSlot: { width: "36px", height: "24px", border: "1px solid", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700", letterSpacing: "1px", transition: "all 0.15s" },
  seqTitle: { fontSize: "9px", letterSpacing: "2px", color: "#4a7a4a", marginBottom: "4px" },
  seqBlock: { border: "1px solid", padding: "8px", display: "flex", flexDirection: "column", gap: "6px", transition: "all 0.2s" },
  seqHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  seqValues: { display: "flex", flexDirection: "column", gap: "3px" },
  seqValue: { padding: "3px 6px", border: "1px solid", fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textAlign: "center", transition: "all 0.1s" },
  resultBanner: { display: "flex", alignItems: "center", gap: "16px", padding: "16px 20px", background: "#060d06", border: "1px solid", borderRadius: "2px" },
  controls: { display: "flex", justifyContent: "center", padding: "4px 0" },
  idleButtons: { display: "flex", gap: "10px" },
  tutButtons: { display: "flex", gap: "10px" },
  btnPrimary: { background: "transparent", border: "1px solid #00ff88", color: "#00ff88", padding: "10px 24px", fontSize: "12px", letterSpacing: "3px", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: "8px", borderRadius: "2px" },
  btnOutline: { background: "transparent", border: "1px solid #ff8c00", color: "#ff8c00", padding: "10px 20px", fontSize: "11px", letterSpacing: "2px", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: "6px", borderRadius: "2px" },
  btnSecondary: { background: "transparent", border: "1px solid #1a4a1a", color: "#4a7a4a", padding: "8px 16px", fontSize: "11px", letterSpacing: "2px", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: "6px", borderRadius: "2px" },
  footer: { display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "14px" },
  footerText: { fontSize: "9px", letterSpacing: "1px", color: "#1a3a1a" },
  footerSep: { color: "#1a3a1a", fontSize: "10px" },
};