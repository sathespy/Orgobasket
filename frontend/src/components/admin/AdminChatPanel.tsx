import React, { useEffect, useState, useRef } from "react";
import axiosInstance from "@/Service/axiosInstance";

interface Chat {
  id: number;
  userId: number;
  orderId: number;
  sender: string;
  message: string;
  timestamp: string;
}

const AdminChatPanel: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<{ userId: number; orderId: number } | null>(null);
  const [messages, setMessages] = useState<Chat[]>([]);
  const [reply, setReply] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Load all active chats
  const loadChats = async () => {
    try {
      const res = await axiosInstance.get<Chat[]>("/api/chat/admin/all");
      setChats(res.data);
    } catch (err) {
      console.error("Error loading chats:", err);
    }
  };

  // Load messages for selected chat
  const loadMessages = async (userId: number, orderId: number) => {
    try {
      const res = await axiosInstance.get<Chat[]>("/api/chat/messages", {
        params: { userId, orderId },
      });
      setMessages(res.data);
      scrollToBottom();
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  };

  const openChat = (userId: number, orderId: number) => {
    setSelectedChat({ userId, orderId });
    loadMessages(userId, orderId);
  };

  const sendReply = async () => {
    if (!reply.trim() || !selectedChat) return;

    const newMessage: Chat = {
      id: Date.now(),
      userId: selectedChat.userId,
      orderId: selectedChat.orderId,
      sender: "admin",
      message: reply,
      timestamp: new Date().toISOString(),
    };

    try {
      await axiosInstance.post("/api/chat/send", {
        userId: newMessage.userId,
        orderId: newMessage.orderId,
        sender: newMessage.sender,
        message: newMessage.message,
      });

      setMessages((prev) => [...prev, newMessage]);
      setReply("");
      scrollToBottom();
    } catch (err) {
      console.error("Error sending reply:", err);
    }
  };

  // Poll active chats every 2 seconds
  useEffect(() => {
    loadChats(); // initial fetch
    const chatInterval = setInterval(loadChats, 2000);
    return () => clearInterval(chatInterval);
  }, []);

  // Poll messages for selected chat every 2 seconds
  useEffect(() => {
    if (!selectedChat) return;

    const fetchMessages = () => {
      loadMessages(selectedChat.userId, selectedChat.orderId);
    };

    fetchMessages(); // initial fetch
    const messageInterval = setInterval(fetchMessages, 2000);

    return () => clearInterval(messageInterval);
  }, [selectedChat]);

  // Get unique chat sessions
  const uniqueChats = Array.from(
    new Map(chats.map((chat) => [`${chat.userId}-${chat.orderId}`, chat])).values()
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left: Chat List */}
      <div className="w-1/3 border-r bg-white p-4 overflow-y-auto">
        <h2 className="text-lg font-bold text-green-700 mb-3">Active Chats 💬</h2>
        {uniqueChats.length === 0 ? (
          <p className="text-gray-500 text-center">No chats yet</p>
        ) : (
          uniqueChats.map((chat) => (
            <div
              key={`${chat.userId}-${chat.orderId}`}
              onClick={() => openChat(chat.userId, chat.orderId)}
              className={`p-3 mb-2 border rounded-lg cursor-pointer transition ${
                selectedChat?.userId === chat.userId && selectedChat?.orderId === chat.orderId
                  ? "bg-green-100 border-green-400"
                  : "hover:bg-green-50"
              }`}
            >
              <p className="font-semibold text-green-800">User_ID #{chat.userId}</p>
              <p className="text-sm text-gray-600">Order-ID #{chat.orderId}</p>
              <p className="text-xs text-gray-500 truncate">
                {chat.sender === "user" ? "🟢 Customer:" : "🟣 Admin:"} {chat.message}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Right: Messages */}
      <div className="flex-1 flex flex-col p-4">
        {selectedChat ? (
          <>
            <div className="flex-1 border bg-white rounded-lg p-4 overflow-y-auto shadow-inner">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`my-2 p-2 max-w-[80%] rounded-lg ${
                    msg.sender === "admin"
                      ? "ml-auto bg-green-100 text-right"
                      : "mr-auto bg-gray-200 text-left"
                  }`}
                >
                  <p className="text-sm text-gray-800">{msg.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="mt-3 flex">
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 border border-green-300 rounded-l-md p-2 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
              <button
                onClick={sendReply}
                className="bg-green-600 text-white px-4 rounded-r-md hover:bg-green-700"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a chat to view messages 💬
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatPanel;
