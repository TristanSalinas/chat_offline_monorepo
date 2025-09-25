import type { User } from "../models/User.model";

export type SocketType = "CONNEXION" | "USER_MESSAGE" | "SERVER_MESSAGE";

export interface UserMessagePayload {
  conversation_id: number;
  author_id: number;
  content: string;
}

export interface ServerMessagePayload {
  conversation_id: number;
  author: User;
  content: string;
}

interface BaseSocketMessage<T extends SocketType, P> {
  type: T;
  payload: P;
}

export type ConnexionNotif = BaseSocketMessage<"CONNEXION", User>;
export type UserMessage = BaseSocketMessage<"USER_MESSAGE", UserMessagePayload>;
export type ServerMessage = BaseSocketMessage<
  "SERVER_MESSAGE",
  ServerMessagePayload
>;

// Union of all socket messages
export type SocketMessage = ConnexionNotif | UserMessage | ServerMessage;
