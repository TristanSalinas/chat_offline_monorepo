/**
 * conversations.manager.ts handle the table conversations
 */

import db from "../database.js";
import { Conversation } from "../models/conversation.model.js";
import { PublicUser } from "../models/user.model.js";

export function findConversationById(id: number) {
  return db
    .prepare(
      `
    SELECT *
    FROM conversations 
    WHERE id = @id
  `
    )
    .get({ id }) as Conversation;
}

export function findAllUserConversations(userId: number): Conversation[] {
  return db
    .prepare(
      `
    SELECT c.id, c.is_group, c.created_at
    FROM conversations c
    JOIN conversation_has_users cu ON c.id = cu.conversation_id
    WHERE cu.user_id = @userId
    ORDER BY c.created_at DESC
  `
    )
    .all({ userId }) as Conversation[];
}

export function createConversation(userIds: number[]): Conversation {
  const isGroup = userIds.length > 2;

  const insertConversation = db.prepare(`
    INSERT INTO conversations (is_group)
    VALUES (@is_group)
  `);

  const insertMember = db.prepare(`
    INSERT INTO conversation_has_users (conversation_id, user_id)
    VALUES (@conversation_id, @user_id)
  `);

  const createTx = db.transaction((ids: number[]) => {
    const result = insertConversation.run({
      is_group: isGroup ? 1 : 0,
    });
    const conversation_id = result.lastInsertRowid as number;

    for (const userId of ids) {
      insertMember.run({
        conversation_id: Math.trunc(conversation_id),
        user_id: Math.trunc(userId),
      });
    }
    return findConversationById(conversation_id);
  });

  return createTx(userIds);
}

export function isUserInConversation(
  conversationId: number,
  userId: number
): boolean {
  const stmt = db.prepare(`
    SELECT 1
    FROM conversation_has_users
    WHERE conversation_id = @conversationId
      AND user_id = @userId
    LIMIT 1
  `);

  const result = stmt.get({ conversationId, userId });
  return !!result;
}

export function getUsersInConversation(conversationId: number): PublicUser[] {
  const stmt = db.prepare(`
    SELECT u.id, u.username
    FROM users u
    JOIN conversation_has_users cu ON u.id = cu.user_id
    WHERE cu.conversation_id = @conversationId
  `);

  return stmt.all({ conversationId }) as PublicUser[];
}

export interface EnrichedConversation {
  id: number;
  is_group: boolean;
  created_at: string;
  participants: PublicUser[];
}

export function findUserConversationsWithParticipants(
  userId: number
): EnrichedConversation[] {
  const stmt = db.prepare(`
      SELECT
      c.id AS conversation_id,
      c.is_group,
      c.created_at,
      json_group_array(
      json_object('id', u.id, 'username', u.username)
      ) AS participants
      FROM conversations c
      JOIN conversation_has_users cu1 ON c.id = cu1.conversation_id
      JOIN conversation_has_users cu2 ON c.id = cu2.conversation_id
      JOIN users u ON cu2.user_id = u.id
      WHERE cu1.user_id = @userId
        AND u.id != @userId
      GROUP BY c.id
      ORDER BY c.created_at DESC;
      `);

  const data = stmt.all({ userId }) as RawConversationRow[];
  if (!data || data.length === 0) {
    return [];
  }
  type RawConversationRow = {
    conversation_id: number;
    is_group: number;
    created_at: string;
    participants: string; // JSON string
  };

  return data.map((row) => ({
    id: row.conversation_id,
    is_group: !!row.is_group,
    created_at: row.created_at,
    participants: JSON.parse(row.participants) as {
      id: number;
      username: string;
    }[],
  }));
}
