"use client";

import { useState, useEffect } from "react";
import { createMission, getMissions, deleteMission } from "@/lib/actions/mission";

type Reward = {
  type: string;
  icon: string;
  label: string;
  value?: string;
};

// Type qui reflète exactement ce que retourne la DB
type DBMission = {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  rewards: {
    id: string;
    icon: string;
    label: string | null;
    value: string;
    missionId: string;
    order: number;
  }[];
  submissions: {
    id: string;
    [key: string]: unknown;
  }[];
};

type Mission = {
  id: string;
  title: string;
  description: string;
  rewards: Reward[];
  submissions: string[];
};

type MissionForm = {
  title: string;
  description: string;
  rewards: Reward[];
  image: string;
  submissions: string[];
};

const defaultReward = (): Reward => ({ type: "", icon: "", label: "", value: "" });
const defaultMission = (): MissionForm => ({
  title: "",
  description: "",
  rewards: [defaultReward()],
  image: "",
  submissions: [""],
});

export default function MissionForm() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [mission, setMission] = useState<MissionForm>(defaultMission());
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchMissions = async () => {
    try {
      const data = await getMissions() as unknown as DBMission[];
      setMissions(data.map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        rewards: m.rewards.map((r) => ({
          type: "",
          icon: r.icon,
          label: r.label ?? "",
          value: r.value,
        })),
        submissions: m.submissions.map((s) => s.id),
      })));
    } catch (err) {
      console.error("Erreur chargement missions :", err);
    } finally {
      setLoadingTable(false);
    }
  };

  useEffect(() => { fetchMissions(); }, []);

  // ── Top-level fields ──────────────────────────────────────────────────────
  const setField = <K extends keyof MissionForm>(key: K, value: MissionForm[K]) =>
    setMission((prev) => ({ ...prev, [key]: value }));

  // ── Rewards helpers ───────────────────────────────────────────────────────
  const addReward = () => setField("rewards", [...mission.rewards, defaultReward()]);
  const removeReward = (i: number) => setField("rewards", mission.rewards.filter((_, idx) => idx !== i));
  const updateReward = <K extends keyof Reward>(i: number, key: K, value: Reward[K]) =>
    setField("rewards", mission.rewards.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));

  // ── Submissions helpers ───────────────────────────────────────────────────
  const addSubmission = () => setField("submissions", [...mission.submissions, ""]);
  const removeSubmission = (i: number) => setField("submissions", mission.submissions.filter((_, idx) => idx !== i));
  const updateSubmission = (i: number, value: string) =>
    setField("submissions", mission.submissions.map((s, idx) => (idx === i ? value : s)));

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteMission(id);
      setMissions((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Erreur suppression :", err);
    } finally {
      setDeletingId(null);
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createMission({
        title: mission.title,
        description: mission.description,
        submissions: mission.submissions.filter((s) => s.trim() !== ""),
        rewards: mission.rewards.map((r) => ({ icon: r.icon, value: r.value ?? r.label, label: r.label })),
      });
      setSubmitted(true);
      setMission(defaultMission());
      setPanelOpen(false);
      fetchMissions();
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      console.error("Erreur lors de la création de la mission :", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

        .mf-root { font-family: 'DM Mono', monospace; color: #e8e4dc; padding: 32px 40px; }

        /* ── Toolbar ── */
        .mf-toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .mf-toolbar-title { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(232,228,220,0.4); }
        .mf-btn-new { display: flex; align-items: center; gap: 8px; background: #ff5032; border: none; border-radius: 2px; color: #fff; cursor: pointer; font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; padding: 9px 16px; text-transform: uppercase; transition: all 0.18s; }
        .mf-btn-new:hover { background: #ff6a50; transform: translateY(-1px); }

        /* ── Table ── */
        .mf-table-wrap { border: 1px solid rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden; }
        table.mf-table { width: 100%; border-collapse: collapse; font-size: 12px; }
        .mf-table thead tr { background: rgba(255,255,255,0.04); border-bottom: 1px solid rgba(255,255,255,0.08); }
        .mf-table th { font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(232,228,220,0.35); padding: 12px 16px; text-align: left; }
        .mf-table tbody tr { border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.15s; }
        .mf-table tbody tr:last-child { border-bottom: none; }
        .mf-table tbody tr:hover { background: rgba(255,255,255,0.03); }
        .mf-table td { padding: 14px 16px; vertical-align: middle; }
        .mf-td-title { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600; max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .mf-td-desc { color: rgba(232,228,220,0.4); max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 11px; }
        .mf-rewards { display: flex; gap: 6px; flex-wrap: wrap; }
        .mf-chip { background: rgba(255,80,50,0.1); border: 1px solid rgba(255,80,50,0.2); border-radius: 2px; color: rgba(255,80,50,0.85); font-size: 10px; letter-spacing: 0.08em; padding: 3px 8px; white-space: nowrap; }
        .mf-empty td { text-align: center; padding: 48px; color: rgba(232,228,220,0.18); font-size: 12px; letter-spacing: 0.12em; }

        .mf-btn-delete { background: none; border: 1px solid rgba(255,80,50,0.2); border-radius: 2px; color: rgba(255,80,50,0.5); cursor: pointer; font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.1em; padding: 5px 12px; transition: all 0.18s; }
        .mf-btn-delete:hover { background: rgba(255,80,50,0.1); color: #ff5032; border-color: rgba(255,80,50,0.5); }
        .mf-btn-delete:disabled { opacity: 0.35; cursor: not-allowed; }

        /* ── Overlay ── */
        .mf-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(4px); z-index: 40; opacity: 0; pointer-events: none; transition: opacity 0.25s; }
        .mf-overlay.open { opacity: 1; pointer-events: all; }

        /* ── Panel ── */
        .mf-panel { position: fixed; top: 0; right: 0; bottom: 0; width: min(640px, 100vw); background: #0e0e14; border-left: 1px solid rgba(255,255,255,0.08); z-index: 50; overflow-y: auto; transform: translateX(100%); transition: transform 0.3s cubic-bezier(0.22,1,0.36,1); }
        .mf-panel.open { transform: translateX(0); }
        .mf-panel-close { position: sticky; top: 0; display: flex; justify-content: flex-end; padding: 16px 20px; background: #0e0e14; border-bottom: 1px solid rgba(255,255,255,0.06); z-index: 51; }
        .mf-btn-close { background: none; border: 1px solid rgba(255,255,255,0.12); border-radius: 2px; color: rgba(232,228,220,0.5); cursor: pointer; font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.1em; padding: 5px 12px; transition: all 0.18s; }
        .mf-btn-close:hover { color: #e8e4dc; border-color: rgba(255,255,255,0.3); }

        /* ── Form (inside panel) ── */
        .mf-card { padding: 36px 40px; display: flex; flex-direction: column; gap: 28px; }
        .mf-card-header { display: flex; align-items: center; gap: 14px; padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .mf-header-badge { width: 8px; height: 8px; background: #ff5032; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 12px #ff5032; animation: mf-pulse 2s ease-in-out infinite; }
        @keyframes mf-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .mf-card-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #e8e4dc; }

        .mf-field { display: flex; flex-direction: column; gap: 7px; }
        .mf-label { font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(232,228,220,0.45); }
        .mf-input, .mf-textarea { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 2px; color: #e8e4dc; font-family: 'DM Mono', monospace; font-size: 13px; padding: 11px 14px; width: 100%; transition: border-color 0.18s, background 0.18s; outline: none; }
        .mf-input:focus, .mf-textarea:focus { border-color: rgba(255,80,50,0.5); background: rgba(255,255,255,0.06); }
        .mf-input::placeholder, .mf-textarea::placeholder { color: rgba(232,228,220,0.2); }
        .mf-textarea { resize: vertical; min-height: 90px; }

        .mf-section-label { display: flex; align-items: center; gap: 12px; font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(232,228,220,0.5); }
        .mf-section-label::after { content:''; flex:1; height:1px; background: rgba(255,255,255,0.07); }

        .mf-repeater-item { border: 1px solid rgba(255,255,255,0.08); border-radius: 2px; padding: 18px; margin-bottom: 8px; background: rgba(255,255,255,0.02); transition: border-color 0.18s; }
        .mf-repeater-item:hover { border-color: rgba(255,255,255,0.14); }
        .mf-repeater-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
        .mf-item-index { font-size: 10px; letter-spacing: 0.14em; color: rgba(255,80,50,0.7); font-weight: 500; }
        .mf-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        .mf-btn-remove { background: none; border: 1px solid rgba(255,80,50,0.25); border-radius: 2px; color: rgba(255,80,50,0.6); cursor: pointer; font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.1em; padding: 4px 10px; transition: all 0.18s; }
        .mf-btn-remove:hover { background: rgba(255,80,50,0.1); color: #ff5032; border-color: rgba(255,80,50,0.5); }

        .mf-btn-add { background: none; border: 1px dashed rgba(255,255,255,0.18); border-radius: 2px; color: rgba(232,228,220,0.45); cursor: pointer; font-family: 'DM Mono', monospace; font-size: 12px; letter-spacing: 0.1em; padding: 10px; text-align: center; width: 100%; transition: all 0.18s; margin-top: 4px; }
        .mf-btn-add:hover { border-color: rgba(255,255,255,0.35); color: #e8e4dc; background: rgba(255,255,255,0.03); }

        .mf-submission-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
        .mf-submission-row .mf-input { flex: 1; }

        .mf-btn-submit { width: 100%; background: #ff5032; border: none; border-radius: 2px; color: #fff; cursor: pointer; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.18em; padding: 15px; text-transform: uppercase; transition: all 0.18s; }
        .mf-btn-submit:hover:not(:disabled) { background: #ff6a50; transform: translateY(-1px); }
        .mf-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .mf-btn-submit.success { background: #1e7f4e; pointer-events: none; }
      `}</style>

      <div className="mf-root">
        {/* Toolbar */}
        <div className="mf-toolbar">
          <span className="mf-toolbar-title">
            {loadingTable ? "…" : `${missions.length} mission${missions.length !== 1 ? "s" : ""}`}
          </span>
          <button className="mf-btn-new" onClick={() => setPanelOpen(true)}>
            + New Mission
          </button>
        </div>

        {/* Table */}
        <div className="mf-table-wrap">
          <table className="mf-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Rewards</th>
                <th>Submissions</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loadingTable ? (
                <tr className="mf-empty"><td colSpan={5}>CHARGEMENT…</td></tr>
              ) : missions.length === 0 ? (
                <tr className="mf-empty"><td colSpan={5}>AUCUNE MISSION — CRÉEZ LA PREMIÈRE</td></tr>
              ) : (
                missions.map((m) => (
                  <tr key={m.id}>
                    <td className="mf-td-title">{m.title}</td>
                    <td className="mf-td-desc">{m.description || "—"}</td>
                    <td>
                      <div className="mf-rewards">
                        {m.rewards?.length
                          ? m.rewards.map((r, i) => <span className="mf-chip" key={i}>{r.icon} {r.label}</span>)
                          : <span style={{ color: "rgba(232,228,220,0.2)", fontSize: 11 }}>—</span>
                        }
                      </div>
                    </td>
                    <td style={{ color: "rgba(232,228,220,0.4)", fontSize: 11 }}>
                      {m.submissions?.length ?? 0} champ{(m.submissions?.length ?? 0) !== 1 ? "s" : ""}
                    </td>
                    <td>
                      <button
                        className="mf-btn-delete"
                        onClick={() => handleDelete(m.id)}
                        disabled={deletingId === m.id}
                      >
                        {deletingId === m.id ? "…" : "supprimer"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Overlay */}
      <div className={`mf-overlay${panelOpen ? " open" : ""}`} onClick={() => setPanelOpen(false)} />

      {/* Slide panel */}
      <div className={`mf-panel${panelOpen ? " open" : ""}`}>
        <div className="mf-panel-close">
          <button className="mf-btn-close" onClick={() => setPanelOpen(false)}>✕ fermer</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mf-card">
            <div className="mf-card-header">
              <span className="mf-header-badge" />
              <h2 className="mf-card-title">New Mission</h2>
            </div>

            <div className="mf-field">
              <label className="mf-label">Title</label>
              <input className="mf-input" placeholder="Mission title…" value={mission.title} onChange={(e) => setField("title", e.target.value)} required />
            </div>

            <div className="mf-field">
              <label className="mf-label">Description</label>
              <textarea className="mf-textarea" placeholder="Describe the mission…" value={mission.description} onChange={(e) => setField("description", e.target.value)} />
            </div>

            <div className="mf-field">
              <label className="mf-label">Image URL</label>
              <input className="mf-input" placeholder="https://…" value={mission.image} onChange={(e) => setField("image", e.target.value)} />
            </div>

            {/* Rewards */}
            <div>
              <div className="mf-section-label">Rewards</div>
              <div style={{ marginTop: 14 }}>
                {mission.rewards.map((reward, i) => (
                  <div className="mf-repeater-item" key={i}>
                    <div className="mf-repeater-header">
                      <span className="mf-item-index">REWARD #{String(i + 1).padStart(2, "0")}</span>
                      {mission.rewards.length > 1 && (
                        <button type="button" className="mf-btn-remove" onClick={() => removeReward(i)}>remove</button>
                      )}
                    </div>
                    <div className="mf-row-2" style={{ marginBottom: 12 }}>
                      <div className="mf-field">
                        <label className="mf-label">Type</label>
                        <input className="mf-input" placeholder="xp / badge…" value={reward.type} onChange={(e) => updateReward(i, "type", e.target.value)} />
                      </div>
                      <div className="mf-field">
                        <label className="mf-label">Icon</label>
                        <input className="mf-input" placeholder="⭐ or URL" value={reward.icon} onChange={(e) => updateReward(i, "icon", e.target.value)} />
                      </div>
                    </div>
                    <div className="mf-row-2">
                      <div className="mf-field">
                        <label className="mf-label">Label</label>
                        <input className="mf-input" placeholder="Display label" value={reward.label} onChange={(e) => updateReward(i, "label", e.target.value)} />
                      </div>
                      <div className="mf-field">
                        <label className="mf-label">Value (optional)</label>
                        <input className="mf-input" placeholder="e.g. 500" value={reward.value ?? ""} onChange={(e) => updateReward(i, "value", e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="mf-btn-add" onClick={addReward}>+ add reward</button>
              </div>
            </div>

            {/* Submissions */}
            <div>
              <div className="mf-section-label">Submissions</div>
              <div style={{ marginTop: 14 }}>
                {mission.submissions.map((sub, i) => (
                  <div className="mf-submission-row" key={i}>
                    <input className="mf-input" placeholder={`Submission ${i + 1}…`} value={sub} onChange={(e) => updateSubmission(i, e.target.value)} />
                    {mission.submissions.length > 1 && (
                      <button type="button" className="mf-btn-remove" onClick={() => removeSubmission(i)}>×</button>
                    )}
                  </div>
                ))}
                <button type="button" className="mf-btn-add" onClick={addSubmission}>+ add submission</button>
              </div>
            </div>

            <button type="submit" disabled={loading} className={`mf-btn-submit${submitted ? " success" : ""}`}>
              {loading ? "Saving…" : submitted ? "✓ Mission saved" : "Create mission"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}