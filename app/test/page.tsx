"use client";
import { WDLTitle } from "@/components/wdl/title";
import { updateMyMoney, updateMyPoints } from "@/lib/actions/user-actions";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
export default function TestPage() {
  const router = useRouter();

  const completeMission = async () => {
    const res = await updateMyPoints(10);

    if (!res.success) {
      alert(res.error);
      return;
    }

    await updateMyMoney(5);

    toast.success('Ajout OK !')
    router.refresh();
  };
  return (
    <div className="p-4">
      <WDLTitle
        badge="EN COURS"
        sub="Vous retrouvez tous les composants dans le dossier wdl (watch dogs legion)"
      >
        Bienvenue dans la page de test des composants du site
      </WDLTitle>
      <hr />
      <button
        onClick={completeMission}
        className="bg-black text-white px-4 py-2"
      >
        Compléter mission
      </button>
    </div>
  );
}
