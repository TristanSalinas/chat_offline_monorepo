import type { User } from "./User.model";

export interface EnrichedMessage {
  id: number;
  content: string;
  conversation_id: number;
  created_at: string;
  author: User;
}
