import type { LoaderData } from "../types/LoaderData.type";
import { useEffect, useState } from "react";
import { http } from "../utils/authFetch";
import type { Conversation } from "../models/Conversation.model";
import type { EnrichedConversation } from "../models/EnrichedConversation.model";
import { useWebSocket } from "../context/WebSocketContext";
import type { EnrichedMessage } from "../models/EnrichedMessage.model";
import { useLoaderData } from "react-router-dom";

export default function ChatPage() {
  const { uncontactedUsers }: LoaderData = useLoaderData();

  const [currentConvId, setCurrentConvId] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState<string>("");
  const [messages, setMessages] = useState<EnrichedMessage[]>([]);

  const { sendSocketMessage, socketMessages } = useWebSocket();

  const [conversations, setConversations] = useState<
    EnrichedConversation[] | null
  >(null);
  const allMessages = currentConvId
    ? [
        ...messages,
        ...socketMessages
          .filter(
            (socketMessage) =>
              socketMessage.type === "SERVER_MESSAGE" &&
              socketMessage.payload.conversation_id === currentConvId
          )
          .map(
            (userSocketMessage) => userSocketMessage.payload as EnrichedMessage
          ),
      ]
    : messages;
  useEffect(() => {
    actualiseConversations();
  }, []);
  useEffect(() => {
    if (!currentConvId) return;

    const fetchMessages = async () => {
      const msgs = await http().get<EnrichedMessage[]>(
        `/message/conversation/${currentConvId}`
      );
      setMessages(msgs);
      console.log(msgs);
    };

    fetchMessages();
  }, [currentConvId]);

  const actualiseConversations = async () => {
    const convs = await http().get<EnrichedConversation[]>(
      "/conversation/my-conversations"
    );
    setConversations(convs);
  };
  /**
   * Demande au serveur de créer une nouvelle conversation avec l'utilisateur donné
   * @param userId L'ID de l'utilisateur avec qui démarrer la conversation
   */
  const createConversationWith = async (userId: number) => {
    const newConv = await http().post<Conversation>("/conversation", {
      userId,
    });
    await actualiseConversations();
    setCurrentConvId(newConv.id);
  };

  const switchConversation = (id: number) => {
    setCurrentConvId(id);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentConvId) return;
    const currentUserId = localStorage.getItem("currentUserId");
    if (!currentUserId) return;
    sendSocketMessage({
      type: "USER_MESSAGE",
      payload: {
        author_id: Number(currentUserId),
        conversation_id: currentConvId,
        content: newMessage,
      },
    });
    setNewMessage("");
  };
  return (
    <div className="flex h-screen text-gray-800 bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-300 bg-white p-4 flex flex-col">
        <h2 className="text-lg font-semibold mb-2">Conversations</h2>
        <ul className="flex-1 overflow-y-auto mb-4">
          {conversations?.map((conv) => (
            <li key={conv.id}>
              <button
                className={`w-full text-left px-2 py-1 rounded mb-1 hover:bg-gray-200 ${
                  currentConvId === conv.id ? "bg-gray-200 font-semibold" : ""
                }`}
                onClick={() => switchConversation(conv.id)}
              >
                {conv.participants[0].username}
              </button>
            </li>
          ))}
        </ul>

        <h2 className="text-lg font-semibold mb-2">Nouveaux contacts</h2>
        <ul className="flex-1 overflow-y-auto">
          {uncontactedUsers.map((user) => (
            <li key={user.id}>
              <button
                className="w-full text-left px-2 py-1 rounded mb-1 hover:bg-gray-200"
                onClick={() => createConversationWith(user.id)}
              >
                {user.username}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Chat Panel */}
      <main className="flex-1 flex flex-col p-4">
        {currentConvId ? (
          <>
            <div className="flex-1 overflow-y-auto mb-4 space-y-2">
              {allMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-2 rounded max-w-xs ${
                    msg.author.id ===
                    Number(localStorage.getItem("currentUserId"))
                      ? "bg-blue-100 self-end"
                      : "bg-gray-200 self-start"
                  }`}
                >
                  <strong className="block text-sm">
                    {msg.author.username}
                  </strong>
                  <span className="text-sm">{msg.content}</span>
                </div>
              ))}
            </div>

            <form className="flex gap-2" onSubmit={sendMessage}>
              <input
                className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Écris un message..."
              />
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Envoyer
              </button>
            </form>
          </>
        ) : (
          <p className="text-center text-gray-500 mt-20">
            Sélectionne une conversation pour discuter.
          </p>
        )}
      </main>
    </div>
  );
}
