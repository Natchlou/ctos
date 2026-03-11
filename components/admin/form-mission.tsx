"use client";

import { useState } from "react";
import { createMission } from "@/lib/actions/mission";

type Reward = {
  type: string;
  icon: string;
  label: string;
  value?: string;
};

type Mission = {
  title: string;
  description: string;
  rewards: Reward[];
  image: string;
  submissions: string[];
};

const defaultReward = (): Reward => ({
  type: "",
  icon: "",
  label: "",
  value: "",
});

const defaultMission = (): Mission => ({
  title: "",
  description: "",
  rewards: [defaultReward()],
  image: "",
  submissions: [""],
});

export default function MissionForm() {
  const [mission, setMission] = useState<Mission>(defaultMission());
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Top-level fields ──────────────────────────────────────────────────────
  const setField = <K extends keyof Mission>(key: K, value: Mission[K]) =>
    setMission((prev) => ({ ...prev, [key]: value }));

  // ── Rewards helpers ───────────────────────────────────────────────────────
  const addReward = () =>
    setField("rewards", [...mission.rewards, defaultReward()]);

  const removeReward = (i: number) =>
    setField(
      "rewards",
      mission.rewards.filter((_, idx) => idx !== i)
    );

  const updateReward = <K extends keyof Reward>(
    i: number,
    key: K,
    value: Reward[K]
  ) =>
    setField(
      "rewards",
      mission.rewards.map((r, idx) => (idx === i ? { ...r, [key]: value } : r))
    );

  // ── Submissions helpers ───────────────────────────────────────────────────
  const addSubmission = () =>
    setField("submissions", [...mission.submissions, ""]);

  const removeSubmission = (i: number) =>
    setField(
      "submissions",
      mission.submissions.filter((_, idx) => idx !== i)
    );

  const updateSubmission = (i: number, value: string) =>
    setField(
      "submissions",
      mission.submissions.map((s, idx) => (idx === i ? value : s))
    );

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createMission({
        title: mission.title,
        description: mission.description,
        submissions: mission.submissions.filter((s) => s.trim() !== ""),
        rewards: mission.rewards.map((r) => ({
          icon: r.icon,
          value: r.value ?? r.label,
          label: r.label,
        })),
      });

      setSubmitted(true);
      setMission(defaultMission());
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

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #0a0a0f;
          color: #e8e4dc;
          font-family: 'DM Mono', monospace;
          min-height: 100vh;
        }

        .page {
          min-height: 100vh;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 48px 20px 80px;
          background:
            radial-gradient(ellipse 80% 50% at 20% 10%, rgba(255,80,50,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(80,140,255,0.07) 0%, transparent 60%),
            #0a0a0f;
        }

        .card {
          width: 100%;
          max-width: 680px;
          background: rgba(255,255,255,0.032);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 2px;
          backdrop-filter: blur(12px);
          overflow: hidden;
        }

        .card-header {
          padding: 36px 40px 28px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .header-badge {
          width: 8px; height: 8px;
          background: #ff5032;
          border-radius: 50%;
          flex-shrink: 0;
          box-shadow: 0 0 12px #ff5032;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #e8e4dc;
        }

        .card-body {
          padding: 36px 40px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        /* ── Field ── */
        .field { display: flex; flex-direction: column; gap: 7px; }

        .label {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(232,228,220,0.45);
        }

        .input, .textarea {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 2px;
          color: #e8e4dc;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          padding: 11px 14px;
          width: 100%;
          transition: border-color 0.18s, background 0.18s;
          outline: none;
        }

        .input:focus, .textarea:focus {
          border-color: rgba(255,80,50,0.5);
          background: rgba(255,255,255,0.06);
        }

        .input::placeholder, .textarea::placeholder {
          color: rgba(232,228,220,0.2);
        }

        .textarea { resize: vertical; min-height: 90px; }

        /* ── Divider ── */
        .section-label {
          display: flex;
          align-items: center;
          gap: 12px;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(232,228,220,0.5);
        }

        .section-label::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.07);
        }

        /* ── Repeater ── */
        .repeater { display: flex; flex-direction: column; gap: 0; }

        .repeater-item {
          position: relative;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 2px;
          padding: 18px 18px 16px;
          margin-bottom: 8px;
          background: rgba(255,255,255,0.02);
          transition: border-color 0.18s;
        }

        .repeater-item:hover { border-color: rgba(255,255,255,0.14); }

        .repeater-item-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }

        .item-index {
          font-size: 10px;
          letter-spacing: 0.14em;
          color: rgba(255,80,50,0.7);
          font-weight: 500;
        }

        .row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        /* ── Buttons ── */
        .btn-remove {
          background: none;
          border: 1px solid rgba(255,80,50,0.25);
          border-radius: 2px;
          color: rgba(255,80,50,0.6);
          cursor: pointer;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.1em;
          padding: 4px 10px;
          transition: all 0.18s;
        }

        .btn-remove:hover {
          background: rgba(255,80,50,0.1);
          color: #ff5032;
          border-color: rgba(255,80,50,0.5);
        }

        .btn-add {
          background: none;
          border: 1px dashed rgba(255,255,255,0.18);
          border-radius: 2px;
          color: rgba(232,228,220,0.45);
          cursor: pointer;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          letter-spacing: 0.1em;
          padding: 10px;
          text-align: center;
          width: 100%;
          transition: all 0.18s;
          margin-top: 4px;
        }

        .btn-add:hover {
          border-color: rgba(255,255,255,0.35);
          color: #e8e4dc;
          background: rgba(255,255,255,0.03);
        }

        /* ── Submission row ── */
        .submission-row {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 8px;
        }

        .submission-row .input { flex: 1; }

        /* ── Submit ── */
        .card-footer {
          padding: 0 40px 40px;
        }

        .btn-submit {
          width: 100%;
          background: #ff5032;
          border: none;
          border-radius: 2px;
          color: #fff;
          cursor: pointer;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.18em;
          padding: 15px;
          text-transform: uppercase;
          transition: all 0.18s;
          position: relative;
          overflow: hidden;
        }

        .btn-submit:hover:not(:disabled) { background: #ff6a50; transform: translateY(-1px); }
        .btn-submit:active:not(:disabled) { transform: translateY(0); }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-submit.success {
          background: #1e7f4e;
          pointer-events: none;
        }
      `}</style>

      <div className="page">
        <div className="card">
          <div className="card-header">
            <span className="header-badge" />
            <h1 className="card-title">New Mission</h1>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="card-body">

              {/* ── Core fields ── */}
              <div className="field">
                <label className="label">Title</label>
                <input
                  className="input"
                  placeholder="Mission title…"
                  value={mission.title}
                  onChange={(e) => setField("title", e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label className="label">Description</label>
                <textarea
                  className="textarea"
                  placeholder="Describe the mission…"
                  value={mission.description}
                  onChange={(e) => setField("description", e.target.value)}
                />
              </div>

              <div className="field">
                <label className="label">Image URL</label>
                <input
                  className="input"
                  placeholder="https://…"
                  value={mission.image}
                  onChange={(e) => setField("image", e.target.value)}
                />
              </div>

              {/* ── Rewards repeater ── */}
              <div>
                <div className="section-label">Rewards</div>
                <div style={{ marginTop: 14 }}>
                  <div className="repeater">
                    {mission.rewards.map((reward, i) => (
                      <div className="repeater-item" key={i}>
                        <div className="repeater-item-header">
                          <span className="item-index">REWARD #{String(i + 1).padStart(2, "0")}</span>
                          {mission.rewards.length > 1 && (
                            <button
                              type="button"
                              className="btn-remove"
                              onClick={() => removeReward(i)}
                            >
                              remove
                            </button>
                          )}
                        </div>

                        <div className="row-2" style={{ marginBottom: 12 }}>
                          <div className="field">
                            <label className="label">Type</label>
                            <input
                              className="input"
                              placeholder="xp / badge / token…"
                              value={reward.type}
                              onChange={(e) => updateReward(i, "type", e.target.value)}
                            />
                          </div>
                          <div className="field">
                            <label className="label">Icon</label>
                            <input
                              className="input"
                              placeholder="⭐ or URL"
                              value={reward.icon}
                              onChange={(e) => updateReward(i, "icon", e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="row-2">
                          <div className="field">
                            <label className="label">Label</label>
                            <input
                              className="input"
                              placeholder="Display label"
                              value={reward.label}
                              onChange={(e) => updateReward(i, "label", e.target.value)}
                            />
                          </div>
                          <div className="field">
                            <label className="label">Value (optional)</label>
                            <input
                              className="input"
                              placeholder="e.g. 500"
                              value={reward.value ?? ""}
                              onChange={(e) => updateReward(i, "value", e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="btn-add" onClick={addReward}>
                    + add reward
                  </button>
                </div>
              </div>

              {/* ── Submissions repeater ── */}
              <div>
                <div className="section-label">Submissions</div>
                <div style={{ marginTop: 14 }}>
                  {mission.submissions.map((sub, i) => (
                    <div className="submission-row" key={i}>
                      <input
                        className="input"
                        placeholder={`Submission ${i + 1}…`}
                        value={sub}
                        onChange={(e) => updateSubmission(i, e.target.value)}
                      />
                      {mission.submissions.length > 1 && (
                        <button
                          type="button"
                          className="btn-remove"
                          onClick={() => removeSubmission(i)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="btn-add" onClick={addSubmission}>
                    + add submission
                  </button>
                </div>
              </div>

            </div>

            <div className="card-footer">
              <button
                type="submit"
                disabled={loading}
                className={`btn-submit${submitted ? " success" : ""}`}
              >
                {loading ? "Saving…" : submitted ? "✓ Mission saved" : "Create mission"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}