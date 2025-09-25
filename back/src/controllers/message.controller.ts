import express, { Request, Response } from "express";
import { Message } from "../models/message.model.js";
import {
  createMessage,
  findAllByConversationId,
  findAllByIdWithAuthor,
} from "../managers/messages.manager.js";
import { checkToken } from "../middlewares/check-token.js";
import { findAllUserConversations } from "../managers/conversations.manager.js";

const messageRouter = express.Router();

// POST /messages - créer un message
messageRouter.post("/", checkToken, (req: Request, res: Response) => {
  const { author_id, conversation_id, content } = req.body;
  const authUser = req.currentUser;

  const allConversion = findAllUserConversations(authUser?.id ?? -1);
  const isMember = allConversion?.some(
    (conversation) => conversation.id === conversation_id
  );

  if (!isMember)
    return res.status(400).json({ error: "Pas un membre de la conversation" });

  if (!author_id || !conversation_id || !content) {
    return res.status(400).json({ error: "Champs requis manquants" });
  }
  const message = { author_id, conversation_id, content } as Omit<
    Message,
    "id" | "createdAt"
  >;

  const savedMessage = createMessage(message);
  res.status(201).json(savedMessage);
});

// GET /messages/conversation/:id - tous les messages d’une conversation
messageRouter.get("/conversation/:id", (req: Request, res: Response) => {
  const conversationId = parseInt(req.params.id);
  const messages = findAllByIdWithAuthor(conversationId);
  res.json(messages);
});

export default messageRouter;
