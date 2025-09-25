import {
  getUsersInConversation,
  isUserInConversation,
} from "../managers/conversations.manager.js";
import { createMessage } from "../managers/messages.manager.js";
import { findUserById } from "../managers/users.manager.js";
import { PublicUser } from "../models/user.model.js";
import { ServerMessage, SocketMessage } from "./socket.types.js";
import type { WebSocket } from "ws";

export const handleWsMessage = (
  socketMessage: SocketMessage,
  currentUser: PublicUser,
  userSocket: Map<number, WebSocket>
) => {
  switch (socketMessage.type) {
    case "USER_MESSAGE":
      const payload = socketMessage.payload;
      if (!isUserInConversation(payload.conversation_id, currentUser.id)) {
        return;
      }
      const message = createMessage({
        author_id: currentUser.id,
        conversation_id: payload.conversation_id,
        content: payload.content,
      });
      const { author_id, conversation_id, content } = message;
      const author = findUserById(author_id);
      if (!author) return;
      const messagePayload: ServerMessage = {
        type: "SERVER_MESSAGE",
        payload: {
          author,
          conversation_id,
          content,
        },
      };

      const recievers = getUsersInConversation(payload.conversation_id);
      recievers.forEach((reciever) => {
        if (userSocket.has(reciever.id)) {
          userSocket.get(reciever.id)?.send(JSON.stringify(messagePayload));
        }
      });
      break;
    case "CONNEXION":
      break;
  }
};
