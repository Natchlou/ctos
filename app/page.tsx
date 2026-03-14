"use client";

import { useState } from "react";
import { HammerIcon } from "lucide-react";
import { CoinIcon } from "@/components/icons";
import MissionsPage from "@/components/page/missions";
import MapsPage from "@/components/page/maps";

type Tab = "Map" | "Missions" | "Tech" | "Team" | "Data" | "Store";

function renderPage(tab: Tab) {
  switch (tab) {
    case "Map":
      return <MapsPage />
    case "Missions":
      return <MissionsPage />
    default:
      return (
        <div className="flex mx-auto">
          <p className="text-red-500 flex gap-2">
            <HammerIcon className="text-red-500/70" /> Page en cours de
            construction
          </p>
        </div>
      );
  }
}

const TABS: Tab[] = ["Map", "Missions", "Tech", "Team", "Data", "Store"];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Map");

  return (
    <div className="h-screen overflow-hidden bg-zinc-50 font-sans dark:bg-black">
      <main className="h-full w-full flex flex-col bg-white dark:bg-black">

        {/* Tabs — hauteur fixe */}
        <nav className="flex-none flex gap-1 border-b border-zinc-200 dark:border-zinc-800 px-4 py-2 items-center">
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
          <div className="ml-auto">
            <p className="flex items-center gap-2">
              <CoinIcon />
              <span className="text-xl font-bold">10</span>
            </p>
          </div>
        </nav>

        {/* Contenu — prend tout l'espace restant sans déborder */}
        <div className="flex-1 min-h-0">
          {renderPage(activeTab)}
        </div>

      </main>
    </div>
  );
}