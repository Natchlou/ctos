"use client";
import HexDecoder from "@/components/games/HexDecoder";
import KeyloggerBypass from "@/components/games/KeyloggerBypass";
import LetterRoulette from "@/components/games/LetterRoulette";
import { toast } from "sonner";

export default function GamesPage() {
  const words = []
  return (
    <LetterRoulette
      word="albion"
      speed={300}
      onSuccess={() => toast.success("Hack réussi !")}
      onFailure={() => toast.error('Accès refusé !')}
    />
    // <KeyloggerBypass
    //   sequenceLength={10} // nombre de touches à intercepter
    //   displayDuration={1200} // temps d'affichage en ms (difficulté)
    //   interval={400} // délai entre chaque touche
    //   onSuccess={() => toast.success("Bypassed!")}
    //   onFailure={() => toast.error("Blocked!")}
    // />
    // <HexDecoder
    //   cols={5} // largeur de la grille
    //   rows={4} // hauteur de la grille
    //   sequenceCount={3} // nombre de séquences à trouver
    //   sequenceLength={3} // longueur de chaque séquence
    //   timeLimit={60} // secondes avant échec
    //   onSuccess={() => toast.success("Hack réussi !")}
    //   onFailure={() => toast.error("Accès refusé !")}
    // />
  );
}
