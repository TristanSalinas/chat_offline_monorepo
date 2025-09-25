/**
 * messages.manager.ts handle the table messages
 */

import db from "../database.js";
import { Message } from "../models/message.model.js";
import { PublicUser } from "../models/user.model.js";

export function findAllByConversationId(conversationId: number) {
  return db
    .prepare(
      `
        SELECT *
        FROM messages
        WHERE conversation_id = @conversationId
        ORDER BY created_at ASC
        `
    )
    .all({ conversationId }) as Message[] | undefined;
}

export function createMessage({
  author_id,
  conversation_id,
  content,
}: Omit<Message, "id" | "createdAt">): Message {
  const result = db
    .prepare(
      `
      INSERT INTO messages (author_id, conversation_id, content) VALUES (?, ?, ?)
    `
    )
    .run(Math.trunc(author_id), Math.trunc(conversation_id), content);
  const messageId = result.lastInsertRowid as number;

  const createdMessage = db
    .prepare(`SELECT * FROM messages WHERE id = ?`)
    .get(messageId) as Message;

  return createdMessage;
}

export interface EnrichedMessage {
  id: number;
  content: string;
  created_at: string;
  author: PublicUser;
}

export function findAllByIdWithAuthor(
  conversation_id: number
): EnrichedMessage[] {
  const stmt = db.prepare(`
    SELECT
      m.id AS message_id,
      m.conversation_id,
      m.content,
      m.created_at,
      u.id AS author_id,
      u.username AS author_username
    FROM messages m
    JOIN users u ON m.author_id = u.id
    WHERE m.conversation_id = @conversation_id
    ORDER BY m.created_at ASC;
  `);

  const rows: any[] = stmt.all({ conversation_id });

  return rows.map((row) => ({
    id: row.message_id,
    content: row.content,
    created_at: row.created_at,
    author: {
      id: row.author_id,
      username: row.author_username,
    },
  }));
}
