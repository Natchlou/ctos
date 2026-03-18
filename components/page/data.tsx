"use client";

import { Data } from "@/lib/schema";
import { useState, useEffect } from "react";
import ItemData from "../data/item";
import { getDataEntries } from "@/lib/actions";

function SkeletonList() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} style={{
          padding: "14px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          opacity: 0.4 - i * 0.05,
        }}>
          <div style={{ height: "14px", width: "70%", background: "rgba(255,255,255,0.08)", marginBottom: "6px" }} />
          <div style={{ height: "10px", width: "30%", background: "rgba(255,255,255,0.05)" }} />
        </div>
      ))}
    </>
  );
}

export default function DataPage() {
  const [datas, setDatas] = useState<Data[]>([]);
  const [selectedData, setSelectedData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDataEntries()
      .then((result) => {
        if (!result.success) {
          setError(result.error);
          return;
        }
        setDatas(result.data);
        if (result.data.length > 0) setSelectedData(result.data[0]);
      })
      .catch(() => setError("Connexion perdue"))
      .finally(() => setLoading(false));
  }, []);

  if (error) {
    return (
      <div style={{ ...styles.root, alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "#e85c0a", fontFamily: "var(--font-mono)", fontSize: "12px", letterSpacing: "2px" }}>
          ✕ {error.toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* ── Sidebar gauche ── */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarInner}>
          {loading ? (
            <SkeletonList />
          ) : (
            datas.map((data) => {
              const isSelected = selectedData?.id === data.id;
              return (
                <button
                  key={data.id}
                  onClick={() => setSelectedData(data)}
                  style={{
                    ...styles.item,
                    background: isSelected
                      ? "linear-gradient(90deg, rgba(0,180,220,0.22) 0%, rgba(0,180,220,0.08) 100%)"
                      : "transparent",
                    borderLeft: isSelected
                      ? "3px solid #00b4dc"
                      : "3px solid transparent",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  {isSelected && <div style={styles.selectedDot} />}
                  <div style={styles.itemText}>
                    <span style={{
                      ...styles.itemTitle,
                      color: isSelected ? "#ffffff" : "rgba(255,255,255,0.65)",
                    }}>
                      {data.title}
                    </span>
                    <span style={{
                      ...styles.itemType,
                      color: isSelected ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.3)",
                    }}>
                      {data.type.charAt(0).toUpperCase() + data.type.slice(1).toLowerCase()}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ── Séparateur vertical ── */}
      <div style={styles.separator} />

      {/* ── Contenu principal ── */}
      <main style={styles.main}>
        {loading ? (
          <div style={styles.emptyMain}>
            <span style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-mono)", fontSize: "11px", letterSpacing: "3px" }}>
              CHARGEMENT...
            </span>
          </div>
        ) : selectedData ? (
          <ItemData key={selectedData.id} data={selectedData} />
        ) : (
          <div style={styles.emptyMain}>
            <span style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-mono)", fontSize: "11px", letterSpacing: "3px" }}>
              SÉLECTIONNER UN FICHIER
            </span>
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: "grid",
    gridTemplateColumns: "320px 1px 1fr",
    width: "100%",
    height: "100%",
    background: "linear-gradient(160deg, #0a1520 0%, #060e18 50%, #04090f 100%)",
    fontFamily: "var(--font-sans)",
    overflow: "hidden",
    color: "#fff",
  },
  sidebar: {
    overflowY: "auto",
    overflowX: "hidden",
    scrollbarWidth: "none",
  },
  sidebarInner: {
    display: "flex",
    flexDirection: "column",
    paddingTop: "8px",
    paddingBottom: "24px",
  },
  item: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "13px 20px 13px 16px",
    width: "100%",
    textAlign: "left",
    cursor: "pointer",
    border: "none",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    transition: "background 0.12s, border-left-color 0.12s",
  },
  selectedDot: {
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    background: "#00d4ff",
    boxShadow: "0 0 6px #00d4ff",
    flexShrink: 0,
    marginLeft: "-2px",
  },
  itemText: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    minWidth: 0,
  },
  itemTitle: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: 1.3,
    letterSpacing: "0.01em",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    transition: "color 0.12s",
  },
  itemType: {
    fontSize: "12px",
    fontWeight: 400,
    transition: "color 0.12s",
  },
  separator: {
    background: "rgba(255,255,255,0.07)",
    width: "1px",
    height: "100%",
  },
  main: {
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  emptyMain: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};