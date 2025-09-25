import type { Conversation } from "./Conversation.model";
import type { User } from "./User.model";

export interface EnrichedConversation extends Conversation {
  participants: User[];
}
