type Mission = {
  id: string;
  title: string;
  description: string;
  rewards: Reward[];
  image?: string;
  submissions: Submission[];
  createdAt: Date;
  updatedAt: Date;
};

type Submission = {
  id: string;
  value: string;
  missionId: string;
};

type Reward = {
  id: string;
  value: string;
  missionId: string;
  icon: string;
  label: string | null;
  order: number;
};

export type { Mission, Reward, Submission };
