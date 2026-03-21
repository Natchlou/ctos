import {
  createPoint,
  createZone,
  deletePoint,
  deleteZone,
  getMapData,
} from "@/lib/actions";
import CtosMapWrapper from "../ctOSMapWrapper";

export default async function CtosMapServer({editMode = false}: {editMode: boolean}) {
  const result = await getMapData();

  if (!result.success) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#020d18] font-mono text-[#ff3b3b] tracking-widest text-xs">
        ctOS // ERREUR RÉSEAU · {result.error}
      </div>
    );
  }

  const { points, zones } = result.data;

  return (
    <CtosMapWrapper
      initialPoints={points}
      initialZones={zones}
      onPointAdd={createPoint}
      onPointDelete={deletePoint}
      onZoneAdd={createZone}
      onZoneDelete={deleteZone}
      editMode={editMode}
    />
  );
}