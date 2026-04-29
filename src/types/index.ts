export interface Profile {
  id: string;
  full_name: string | null;
  charity_id: string | null;
  contribution_percentage: number;
  subscription_status: string;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  website: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  score: number;
  date: string;
  created_at: string;
}

export interface Draw {
  id: string;
  month_year: string;
  numbers: number[];
  draw_type: 'random' | 'algorithmic';
  status: 'simulation' | 'published';
  created_at: string;
}

export interface Winner {
  id: string;
  draw_id: string;
  user_id: string;
  match_type: 3 | 4 | 5;
  prize_amount: number;
  status: 'pending' | 'approved' | 'paid';
  proof_url: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  plan: 'monthly' | 'yearly';
  status: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
}

export interface PrizePool {
  id: string;
  draw_id: string;
  total_amount: number;
  five_match_amount: number;
  four_match_amount: number;
  three_match_amount: number;
  created_at: string;
}