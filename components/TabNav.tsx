"use client";

import { useState } from "react";
import { CoinIcon, MoneyIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

type Tab = "Map" | "Missions" | "Tech" | "Team" | "Data" | "Store";

const TABS: Tab[] = ["Map", "Missions", "Tech", "Team", "Data", "Store"];

interface NavProps {
  mapPage: React.ReactNode;
  missionsPage: React.ReactNode;
  dataPage: React.ReactNode;
  fallback: React.ReactNode;
}

export default function TabNav({
  mapPage,
  missionsPage,
  dataPage,
  fallback,
}: NavProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Map");

  const { data: session, isPending } = authClient.useSession();

  const points: number = session?.user?.points ?? 0;
  const money: number = session?.user?.money ?? 0;

  const content: Record<Tab, React.ReactNode> = {
    Map: mapPage,
    Missions: missionsPage,
    Data: dataPage,
    Tech: fallback,
    Team: fallback,
    Store: fallback,
  };

  return (
    <div className="h-screen overflow-hidden bg-zinc-50 font-sans dark:bg-black">
      <main className="h-full w-full flex flex-col bg-white dark:bg-black">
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

          <div className="ml-auto flex gap-8">
            <p className="flex items-center gap-2">
              <CoinIcon />
              <span className="text-xl font-bold">
                {isPending
                  ? "..."
                  : new Intl.NumberFormat(navigator.languages).format(points)}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <MoneyIcon />
              <span className="text-xl font-bold">
                {isPending
                  ? "..."
                  : new Intl.NumberFormat(navigator.languages).format(money)}
              </span>
            </p>
          </div>
        </nav>

        <div className="flex-1 min-h-0">{content[activeTab]}</div>
      </main>
    </div>
  );
}

export type { Tab };
