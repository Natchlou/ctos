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

type Data = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  title: string;
  type: "text" | "audio";
};

export type { Mission, Reward, Submission, Data };
