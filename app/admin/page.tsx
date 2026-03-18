"use client";

import { useState } from "react";
import { HammerIcon } from "lucide-react";
import MissionForm from "@/components/admin/form-mission";
import DataManager from "@/components/admin/form-data";

type Tab = "Missions" | "Tech" | "Team" | "Data" | "Store";

function renderPage(tab: Tab) {
  switch (tab) {
    case "Missions":
      return <MissionForm />;
    case "Data":
      return <DataManager />
    default:
      return (
        <div className="flex mx-auto mt-10">
          <p className="text-red-500 flex gap-2">
            <HammerIcon className="text-red-500/70" /> Page en cours de
            construction
          </p>
        </div>
      );
  }
}

const TABS: Tab[] = ["Missions", "Tech", "Team", "Data", "Store"];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Missions");

  return (
    <div className="h-screen overflow-hidden bg-zinc-50 font-sans dark:bg-black">
      <main className="h-full w-full flex flex-col bg-white dark:bg-black">

        {/* Tabs */}
        <nav className="flex-none flex gap-1 border-b border-zinc-200 dark:border-zinc-800 px-4 items-center">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-2xl font-medium transition-colors relative uppercase
                ${
                  activeTab === tab
                    ? "text-black dark:text-zinc-50 after:absolute after:-bottom-px after:left-0 after:right-0 after:h-0.5 after:bg-black dark:after:bg-zinc-50"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                }
              `}
            >
              {tab}
            </button>
          ))}
          <span className="ml-auto text-xs font-mono text-zinc-400 uppercase tracking-widest">
            Administration
          </span>
        </nav>

        {/* Contenu */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {renderPage(activeTab)}
        </div>

      </main>
    </div>
  );
}