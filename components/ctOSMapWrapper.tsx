"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { CtosPoint } from "./ctOSMap";
import { createPoint, deletePoint, getPoints } from "@/lib/actions/points";

const CtosMap = dynamic(() => import("./ctOSMap"), { ssr: false });

export default function CtosMapWrapper() {
  const [points, setPoints] = useState<CtosPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const data = await getPoints();
        setPoints(data as CtosPoint[]);
      } catch (error) {
        console.error("Erreur lors du chargement des points :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoints();
  }, []);

  const handlePointAdd = async (point: CtosPoint) => {
    try {
      await createPoint(point);
      const data = await getPoints();
      setPoints(data as CtosPoint[]);
    } catch (error) {
      console.error("Erreur lors de l'ajout du point :", error);
    }
  };

  const handlePointDelete = async (id: string) => {
    try {
      await deletePoint(id);
      setPoints((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Erreur lors de la suppression du point :", error);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#020d18] font-mono text-[#00d4ff] tracking-widest text-xs">
        ctOS // CHARGEMENT DU RÉSEAU...
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <CtosMap
        initialPoints={points}
        defaultCenter={[43.664519, 4.178753]}
        defaultZoom={14}
        editMode={true}
        onPointAdd={handlePointAdd}
        onPointDelete={handlePointDelete}
      />
    </div>
  );
}