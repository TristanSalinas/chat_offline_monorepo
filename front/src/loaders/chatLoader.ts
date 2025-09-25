import type { Conversation } from "../models/Conversation.model";
import type { User } from "../models/User.model";
import type { LoaderData } from "../types/LoaderData.type";
import { http } from "../utils/authFetch";

export async function chatLoader(): Promise<LoaderData> {
  const [myConversations, uncontactedUsers] = await Promise.all([
    http().get<Conversation[]>("/conversation/my-conversations"),
    http().get<User[]>("/conversation/uncontacted-users"),
  ]);

  return { myConversations, uncontactedUsers };
}
