"use client";
import MissionComponent from "@/components/wdl/mission";
import Status from "@/components/wdl/status";
import { getMissions } from "@/lib/actions/mission";
import type { Mission } from "@/lib/types";
import { useState, useEffect } from "react";

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const data = await getMissions();
        setMissions(data);
        if (data.length > 0) {
          setSelectedMission(data[0]);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des missions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMissions();
  }, []);

  const changeMission = (mission: Mission) => {
    setSelectedMission(mission);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>;
  }

  return (
    <div className="grid grid-cols-[500px_1fr] gap-8">
      <div>
        <h1 className="text-2xl font-bold uppercase text-center">Liste des missions</h1>
        <hr />
        {missions.map((mission) => (
          <div
            key={mission.id}
            className="mx-4 mt-2 border p-4 flex gap-3 items-center hover:bg-cyan-100 cursor-pointer"
            onClick={() => changeMission(mission)}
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
