"use client";

import MissionComponent from "@/components/wdl/mission";
import Status from "@/components/wdl/status";
import { getMissions } from "@/lib/actions";
import type { Mission } from "@/lib/schema";
import { useState, useEffect } from "react";

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const result = await getMissions();
        if (!result.success) {
          setError(result.error);
          return;
        }
        setMissions(result.data);
        if (result.data.length > 0) {
          setSelectedMission(result.data[0]);
        }
      } catch (err) {
        console.error("Erreur lors du chargement des missions:", err);
        setError("Impossible de charger les missions.");
      } finally {
        setLoading(false);
      }
    };

    fetchMissions();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#0A0F14] font-mono text-[#00d4ff] tracking-widest text-xs">
        ctOS // CHARGEMENT DES MISSIONS...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#0A0F14] font-mono text-[#FF3B3B] tracking-widest text-xs">
        ctOS // ERREUR · {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[500px_1fr] gap-8 p-4">
      <div>
        <h1 className="text-2xl font-bold uppercase text-center">MISSION PRINCIPALE</h1>
        <hr />
        {missions.map((mission) => (
          <div
            key={mission.id}
            className="mx-4 mt-2 border p-4 flex gap-3 items-center hover:bg-cyan-100 cursor-pointer"
            onClick={() => setSelectedMission(mission)}
          >
            <Status is_completed={false} />
            {mission.title}
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {selectedMission && (
          <MissionComponent key={selectedMission.id} data={selectedMission} />
        )}
      </div>
    </div>
  );
}