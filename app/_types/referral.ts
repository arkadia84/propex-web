export type Referral = {
  id: number;
  name: string | null;
  email: string | null;
  createdAt: string;
  updatedAt: string;
  earnings: number;
};

export type ReferralResponse = {
  limit: number;
  count: number;
  total: number;
  page: number;
  totalPage: number;
  data: Referral[];
};

