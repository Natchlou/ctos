import { HammerIcon } from "lucide-react";
import TabNav from "@/components/TabNav";
import MissionsPage from "@/components/page/missions";
import MapsPage from "@/components/page/maps";
import DataPage from "@/components/page/data";

const Fallback = (
  <div className="flex mx-auto">
    <p className="text-red-500 flex gap-2">
      <HammerIcon className="text-red-500/70" /> Page en cours de construction
    </p>
  </div>
);

export default function Home() {
  return (
    <TabNav
      mapPage={<MapsPage editMode={false}/>}
      missionsPage={<MissionsPage />}
      dataPage={<DataPage />}
      fallback={Fallback}
    />
  );
}