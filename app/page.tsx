import TabNav from "@/components/TabNav";
import MissionsPage from "@/components/page/missions";
import MapsPage from "@/components/page/maps";
import DataPage from "@/components/page/data";
import { WDLTitle } from "@/components/wdl/title";

const Fallback = (
  <WDLTitle level={1} badge={"WORK"}>
    <p>Page en cours de construction</p>
  </WDLTitle>
);

export default function Home() {
  return (
    <TabNav
      mapPage={<MapsPage editMode={false} />}
      missionsPage={<MissionsPage />}
      dataPage={<DataPage />}
      fallback={Fallback}
    />
  );
}
