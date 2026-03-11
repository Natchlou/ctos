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
        // Drizzle retourne metadata en JSON parsé, on cast directement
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
      // Rafraîchit la liste après ajout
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
      <div style={{
        width: "100vw", height: "100vh",
        background: "#020d18",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Share Tech Mono', monospace",
        color: "#00d4ff",
        letterSpacing: 3,
        fontSize: 12,
      }}>
        ctOS // CHARGEMENT DU RÉSEAU...
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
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