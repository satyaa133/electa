export type { Recommendation } from "./services/gemini";

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  profile_photo?: string;
  preferences: {
    genres: string[];
    dietary: string[];
    interests: string[];
  };
  bookmarks: import("./services/gemini").Recommendation[];
  location?: string;
  activities?: {
    id: string;
    type: string;
    itemTitle: string;
    category?: string;
    timestamp: string;
    rec?: import("./services/gemini").Recommendation;
  }[];
}
