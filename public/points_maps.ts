type CtosPointCategory =
  | "camera"
  | "hackable"
  | "objective"
  | "enemy"
  | "intel"
  | "custom";

interface CtosPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  category: CtosPointCategory;
  description?: string;
  status?: "active" | "offline" | "compromised";
  metadata?: Record<string, string>;
}

export function generatePoints(n: number): CtosPoint[] {
  const categories: CtosPointCategory[] = ["camera", "hackable", "objective", "enemy", "intel", "custom"];
  const statuses = ["active", "offline", "compromised"] as const;

  return Array.from({ length: n }, (_, index) => ({
    id: crypto.randomUUID(),
    lat: 43.664193 + (Math.random() - 0.5) * 0.1,
    lng: 4.177272  + (Math.random() - 0.5) * 0.1,
    label: `Point-${index + 1}`,
    category: categories[index % categories.length],
    status: statuses[index % statuses.length],
    description: `Point généré automatiquement n°${index + 1}`,
    metadata: {
      Priorité: "Critique",
      Gardes: "4 actifs",
      Temps: "Limité",
    },
  }));
}
