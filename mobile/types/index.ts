export interface ProfileResponse {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  go_to_drink: number;
  drinks_before_dancing: number;
  first_beer_time: number;
  favorite_activity: number;
  receding_hairline: number;
  drunk_personality: number;
  hangover_cure: number;
  bar_preference: number;
  drunk_food: number;
  getting_home: number;
  drunk_texting_score: number;
  one_more_drink: number;
  karaoke_song?: string;
  bio?: string;
  similarity?: number;
  distance_m?: number;
}

export interface MatchResponse {
  id: string;
  other_user_id: string;
  other_user_name: string;
  other_user_avatar?: string;
  similarity: number;
  created_at: string;
}

export interface MessageResponse {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  weight: number;
  count: number;
}

export interface ProximityAlert {
  type: "nearby_drunk";
  user_id: string;
  similarity: number;
  distance_m: number;
  message: string;
}
