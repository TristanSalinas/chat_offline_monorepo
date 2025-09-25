export interface Message {
  id?: number;
  author_id: number;
  conversation_id: number;
  content: string;
  created_at?: string;
}
