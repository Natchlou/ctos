"use client";

import { useState } from "react";
import type { Mission } from "@/lib/types";
import Status from "./status";
import ReactMarkdown from "react-markdown";
import {
  AwardIcon,
  GiftIcon,
  ZapIcon,
  TrophyIcon,
  StarIcon,
  CoinsIcon,
  GemIcon,
  TargetIcon,
  FlameIcon,
  HeartIcon,
} from "lucide-react";

// Mapping des icônes lucide-react
const iconMap: Record<string, React.ReactNode> = {
  award: <AwardIcon className="w-8 h-8" />,
  gift: <GiftIcon className="w-8 h-8" />,
  zap: <ZapIcon className="w-8 h-8" />,
  trophy: <TrophyIcon className="w-8 h-8" />,
  star: <StarIcon className="w-8 h-8" />,
  coins: <CoinsIcon className="w-8 h-8" />,
  gem: <GemIcon className="w-8 h-8" />,
  target: <TargetIcon className="w-8 h-8" />,
  flame: <FlameIcon className="w-8 h-8" />,
  heart: <HeartIcon className="w-8 h-8" />,
};

const getIcon = (iconName?: string) => {
  if (!iconName) return <GiftIcon className="w-8 h-8" />;
  return iconMap[iconName.toLowerCase()] || <GiftIcon className="w-8 h-8" />;
};

export default function MissionComponent({ data }: { data: Mission }) {
  function capitalizeWords(str: string): string {
  return str
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
  const [completed, setCompleted] = useState(false);

  const handleComplete = () => {
    setCompleted(true);
    // TODO: appeler ton action ici, ex: completeMission(data.id)
  };

  return (
    <div
      className="relative h-full w-full text-slate-100 bg-slate-900 overflow-hidden font-sans select-none"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(10, 25, 41, 0.95) 20%, rgba(10, 25, 41, 0.4) 60%, rgba(10, 25, 41, 0.1) 100%),
          url('${data.image ?? "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=2070&auto=format&fit=crop"}')
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Overlay de grille technologique */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle, #4facfe 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
        }}
      />

      {/* Lignes de scan horizontales subtiles */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-size-[100%_4px,3px_100%]" />

      <div className="relative z-10 p-10 flex flex-col h-full max-w-4xl">
        {/* En-tête */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold tracking-wider mb-6 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            {capitalizeWords(data.title)}
          </h1>

          <div className="flex flex-col gap-4">
            {data.submissions.map((sub, i) => (
              <div key={i} className="flex items-center gap-3">
                <Status is_completed={completed} />
                <span className="text-sm font-bold tracking-widest text-blue-100">
                  {sub.value}
                </span>
              </div>
            ))}
          </div>
        </header>

        {/* Description */}
        <div className="grow max-w-xl">
          {/* Métadonnées Markdown */}
          {data.description && (
            <div
              className="prose prose-invert prose-sm max-w-none mb-12
              prose-headings:text-blue-300 prose-headings:font-bold prose-headings:tracking-widest prose-headings:uppercase prose-headings:text-xs prose-headings:mb-2
              prose-p:text-slate-400 prose-p:leading-relaxed
              prose-a:text-blue-400 prose-a:underline prose-a:underline-offset-2
              prose-strong:text-slate-200
              prose-ul:text-slate-400 prose-li:marker:text-blue-500
              prose-code:text-blue-300 prose-code:bg-slate-800/60 prose-code:px-1 prose-code:rounded
              border-l-2 border-blue-500/30 pl-4 opacity-80"
            >
              <ReactMarkdown>{data.description}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Rewards */}
        <section className="mt-auto">
          <h2 className="text-xs font-black tracking-[0.3em] uppercase mb-4 text-slate-400">
            REWARDS
          </h2>

          <div className="space-y-3 max-w-md">
            {data.rewards?.map((reward, idx) => (
              <div
                key={idx}
                className="group relative flex items-center bg-linear-to-r from-blue-900/40 to-transparent border-l-4 border-blue-500/50 backdrop-blur-sm overflow-hidden"
                style={{
                  clipPath:
                    "polygon(0 0, 95% 0, 100% 25%, 100% 100%, 5% 100%, 0 75%)",
                }}
              >
                <div className="bg-slate-800/80 p-3 w-16 h-16 flex items-center justify-center border-r border-white/10">
                  <div className="opacity-80 group-hover:opacity-100 transition-opacity text-blue-400">
                    {getIcon(reward.icon)}
                  </div>
                </div>

                <div className="pl-4 flex flex-col justify-center">
                  <div className="text-xl font-bold tracking-tight leading-none">
                    {reward.value}
                  </div>
                  {reward.label && (
                    <div className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-widest">
                      {reward.label}
                    </div>
                  )}
                </div>

                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── Boutons bas-droite ── */}
      <div className="absolute bottom-6 right-6 z-20 flex flex-col items-end gap-3">
        {/* Compléter la mission */}
        <button
          onClick={handleComplete}
          disabled={completed}
          className="group flex items-center gap-2 px-5 py-3 text-xs font-mono tracking-widest uppercase font-bold
            transition-all duration-300 disabled:cursor-not-allowed"
          style={{
            clipPath:
              "polygon(0 0, 92% 0, 100% 25%, 100% 100%, 8% 100%, 0 75%)",
            background: completed
              ? "rgba(30, 127, 78, 0.9)"
              : "rgba(79, 172, 254, 0.15)",
            border: completed
              ? "1px solid rgba(30, 127, 78, 0.8)"
              : "1px solid rgba(79, 172, 254, 0.4)",
            backdropFilter: "blur(8px)",
          }}
        >
          {/* Shimmer */}
          {!completed && (
            <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
          )}

          <svg
            className={`w-4 h-4 transition-all ${completed ? "text-green-300" : "text-blue-300 group-hover:text-blue-200"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            {completed ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            )}
          </svg>

          <span
            className={
              completed
                ? "text-green-300"
                : "text-blue-200 group-hover:text-white"
            }
          >
            {completed ? "Mission complétée" : "Compléter la mission"}
          </span>
        </button>
      </div>

      {/* Décoration de coin */}
      <div className="absolute top-0 right-0 p-4 opacity-30">
        <div className="text-[10px] font-mono text-right text-blue-400">
          SYSTEM_NODE: 0x442-B
          <br />
          CONNECTION: SECURE
        </div>
      </div>
    </div>
  );
}
