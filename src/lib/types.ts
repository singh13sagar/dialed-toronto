export type Cafe = {
  id: string;
  name: string;
  neighborhood: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  roast_profile: string | null;
  brew_methods: string[] | null;
  vibe_tags: string[] | null;
  food_tier: string | null;
  food_tags: string[] | null;
  gear_notes: string | null;
  signature_order: string | null;
  blurb: string | null;
  cup_score: number | null;
  vibe_score: number | null;
  food_score: number | null;
  elo_rating: number | null;
  log_count: number | null;
};

export type CupLog = {
  id: string;
  cafe_id: string;
  user_id: string | null;
  author_handle: string | null;
  drink_ordered: string | null;
  cup_score: number | null;
  vibe_score: number | null;
  food_score: number | null;
  tasting_chips: string[] | null;
  one_liner: string | null;
  created_at: string;
};

export type SortKey = "elo" | "cup" | "vibe" | "food" | "near";
export type Dimension = "cup" | "vibe" | "food";
