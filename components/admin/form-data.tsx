"use client";

import { useState, useEffect } from "react";
import { createDataEntry, getDataEntries, deleteDataEntry } from "@/lib/actions";
import { FormBuilder } from "@/components/form-builder";
import { FieldConfig } from "@/components/auto-form-field";
import { DATA_TYPES, type Data } from "@/lib/schema";
import { z } from "zod";
import { toast } from "sonner";

// ─── Schéma ──────────────────────────────────────────────────────────────────

const dataEntrySchema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  type: z.enum(DATA_TYPES),
  description: z.string().min(1, "La description est requise"),
});

type DataEntryForm = z.infer<typeof dataEntrySchema>;

const fields: FieldConfig<DataEntryForm>[] = [
  { name: "title",       label: "Title",       placeholder: "Data title…" },
  { name: "type",        label: "Type",        type: "select", options: DATA_TYPES.map((t) => ({ label: t, value: t })) },
  { name: "description", label: "Description", type: "textarea", placeholder: "Description…" },
];

// ─── Composant ───────────────────────────────────────────────────────────────

export default function DataManager() {
  const [datas, setDatas] = useState<Data[]>([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDatas = async () => {
    setLoadingTable(true);
    const result = await getDataEntries();
    if (!result.success) { setError(result.error); return; }
    setDatas(result.data);
    setLoadingTable(false);
  };

  useEffect(() => { fetchDatas(); }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    const result = await deleteDataEntry(id);
    if (result.success) setDatas((prev) => prev.filter((d) => d.id !== id));
    setDeletingId(null);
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
        .mf-empty td { text-align: center; padding: 48px; color: rgba(232,228,220,0.18); font-size: 12px; letter-spacing: 0.12em; }

        .mf-type-badge { border-radius: 2px; font-size: 10px; letter-spacing: 0.08em; padding: 3px 8px; white-space: nowrap; }
        .mf-type-audio { background: rgba(255,80,50,0.1); border: 1px solid rgba(255,80,50,0.2); color: rgba(255,80,50,0.85); }
        .mf-type-text { background: rgba(100,180,255,0.1); border: 1px solid rgba(100,180,255,0.2); color: rgba(100,180,255,0.85); }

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

        /* ── Form ── */
        .mf-card { padding: 36px 40px; display: flex; flex-direction: column; gap: 28px; }
        .mf-card-header { display: flex; align-items: center; gap: 14px; padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .mf-header-badge { width: 8px; height: 8px; background: #ff5032; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 12px #ff5032; animation: mf-pulse 2s ease-in-out infinite; }
        @keyframes mf-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .mf-card-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #e8e4dc; }

        .mf-field { display: flex; flex-direction: column; gap: 7px; }
        .mf-label { font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(232,228,220,0.45); }
        .mf-input { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 2px; color: #e8e4dc; font-family: 'DM Mono', monospace; font-size: 13px; padding: 11px 14px; width: 100%; transition: border-color 0.18s, background 0.18s; outline: none; }
        .mf-input:focus { border-color: rgba(255,80,50,0.5); background: rgba(255,255,255,0.06); }
        .mf-input::placeholder { color: rgba(232,228,220,0.2); }

        .mf-type-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .mf-type-btn { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 2px; color: rgba(232,228,220,0.45); cursor: pointer; font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; padding: 12px; text-transform: uppercase; transition: all 0.18s; }
        .mf-type-btn.active-audio { background: rgba(255,80,50,0.12); border-color: rgba(255,80,50,0.4); color: #ff5032; }
        .mf-type-btn.active-text { background: rgba(100,180,255,0.12); border-color: rgba(100,180,255,0.4); color: rgba(100,180,255,0.9); }
        .mf-type-btn:hover:not(.active-audio):not(.active-text) { border-color: rgba(255,255,255,0.25); color: #e8e4dc; }

        .mf-btn-submit { width: 100%; background: #ff5032; border: none; border-radius: 2px; color: #fff; cursor: pointer; font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.18em; padding: 15px; text-transform: uppercase; transition: all 0.18s; }
        .mf-btn-submit:hover:not(:disabled) { background: #ff6a50; transform: translateY(-1px); }
        .mf-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .mf-btn-submit.success { background: #1e7f4e; pointer-events: none; }

        .mf-error { color: rgba(255,80,50,0.85); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; padding: 12px 0; }
      `}</style>

      <div className="mf-root">
        <div className="mf-toolbar">
          <span className="mf-toolbar-title">
            {loadingTable ? "…" : `${datas.length} data${datas.length !== 1 ? "s" : ""}`}
          </span>
          <button className="mf-btn-new" onClick={() => setPanelOpen(true)}>+ New Data</button>
        </div>

        {error && <p className="mf-error">✕ {error}</p>}

        {/* Table inchangée */}
        <div className="mf-table-wrap">
          <table className="mf-table">
            <thead><tr><th>Title</th><th>Description</th><th>Type</th><th>Created</th><th /></tr></thead>
            <tbody>
              {loadingTable ? (
                <tr className="mf-empty"><td colSpan={4}>CHARGEMENT…</td></tr>
              ) : datas.length === 0 ? (
                <tr className="mf-empty"><td colSpan={4}>AUCUNE DONNÉE</td></tr>
              ) : datas.map((d) => (
                <tr key={d.id}>
                  <td className="mf-td-title">{d.title}</td>
                  <td className="mf-td-title">{d.description}</td>
                  <td><span className={`mf-type-badge mf-type-${d.type}`}>{d.type}</span></td>
                  <td style={{ color: "rgba(232,228,220,0.4)", fontSize: 11 }}>
                    {new Date(d.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td>
                    <button className="mf-btn-delete" onClick={() => handleDelete(d.id)} disabled={deletingId === d.id}>
                      {deletingId === d.id ? "…" : "supprimer"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Overlay */}
      <div className={`mf-overlay${panelOpen ? " open" : ""}`} onClick={() => setPanelOpen(false)} />

      {/* Panel — seul le contenu du formulaire change */}
      <div className={`mf-panel${panelOpen ? " open" : ""}`}>
        <div className="mf-panel-close">
          <button className="mf-btn-close" onClick={() => setPanelOpen(false)}>✕ fermer</button>
        </div>

        <div className="mf-card">
          <div className="mf-card-header">
            <span className="mf-header-badge" />
            <h2 className="mf-card-title">New Data</h2>
          </div>

          <FormBuilder
            schema={dataEntrySchema}
            defaultValues={{ title: "", type: "text", description: "" }}
            fields={fields}
            action={createDataEntry}
            submitLabel="Create data"
            successMessage="Nouvelle donnée ajouté !"
            onSuccess={() => {
              setPanelOpen(false);
              fetchDatas();
            }}
          />
        </div>
      </div>
    </>
  );
}