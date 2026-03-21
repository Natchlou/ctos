import { HammerIcon } from "lucide-react";
import TabNav from "@/components/TabNav";
import MapsPage from "@/components/page/maps";
import MissionManager from "@/components/admin/form-mission";
import DataManager from "@/components/admin/form-data";
import { WDLTitle } from "@/components/wdl/title";

const Fallback = (
  <WDLTitle level={1} badge={'WORK'}>
    <p>Page en cours de construction</p>
  </WDLTitle>
);

export default function Home() {
  return (
    <TabNav
      mapPage={<MapsPage editMode />}
      missionsPage={<MissionManager />}
      dataPage={<DataManager />}
      fallback={Fallback}
    />
  );
}
