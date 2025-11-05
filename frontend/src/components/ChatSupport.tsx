import React, { useState, KeyboardEvent, ChangeEvent, useEffect } from "react";
import { X } from "lucide-react";
import axiosInstance from "@/Service/axiosInstance";

interface Message {
  sender: "user" | "support";
  text: string;
}

const ChatSupport: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");

  const [userId, setUserId] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);

  // ✅ Listen for chat open event
  useEffect(() => {
    const handleOpenChat = () => {
      const storedUserId = Number(localStorage.getItem("userId"));
      const storedOrderId = Number(localStorage.getItem("orderId"));

      setUserId(storedUserId);
      setOrderId(storedOrderId);
      setIsOpen(true);
    };

    window.addEventListener("open-chat", handleOpenChat);
    return () => window.removeEventListener("open-chat", handleOpenChat);
  }, []);

  // ✅ Fetch messages when chat opens
 useEffect(() => {
  if (!isOpen || !userId || !orderId) return;

  const fetchMessages = async () => {
    try {
      const res = await axiosInstance.get("/api/chat/messages", {
        params: { userId, orderId },
      });
      setMessages(
        res.data.map((msg: any) => ({
          sender: msg.sender === "admin" ? "support" : "user",
          text: msg.message,
        }))
      );
    } catch (err) {
      console.error("❌ Error fetching chat messages:", err);
    }
  };

  // Initial fetch immediately
  fetchMessages();

  // Set interval to fetch every 2 seconds
  const interval = setInterval(fetchMessages, 2000);

  // Clear interval when chat closes or component unmounts
  return () => clearInterval(interval);
}, [isOpen, userId, orderId]);


  const closeChat = () => setIsOpen(false);

  // ✅ Send message
  const sendMessage = async (): Promise<void> => {
    if (!input.trim() || !userId || !orderId) return;

    const newMsg: Message = { sender: "user", text: input };
    setMessages((prev) => [...prev, newMsg]);

    try {
      await axiosInstance.post("/api/chat/send", {
        userId,
        orderId,
        sender: "user",
        message: input,
      });
    } catch (err) {
      console.error("❌ Error sending message:", err);
    }

    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") sendMessage();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setInput(e.target.value);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-6 w-80 bg-white shadow-lg rounded-xl border border-green-400 p-3 z-50 transition-all">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div className="font-bold text-green-700">Order Support</div>
        <button
          onClick={closeChat}
          className="text-gray-500 hover:text-red-500 transition-all"
          title="Close chat"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Chat messages */}
      <div className="h-56 overflow-y-auto border p-2 rounded-md mb-2 bg-gray-50">
        {messages.length === 0 ? (
          <p className="text-gray-400 text-center mt-10 text-sm">
            No messages yet. Start chatting 👋
          </p>
        ) : (
          messages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 my-1 rounded-lg ${
                msg.sender === "user"
                  ? "bg-green-100 text-right"
                  : "bg-gray-200 text-left"
              }`}
            >
              {msg.text}
            </div>
          ))
        )}
      </div>

      {/* Input area */}
      <div className="flex">
        <input
          className="border rounded-l-md p-2 flex-1 outline-none"
          placeholder="Type your message..."
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <button
          className="bg-green-600 text-white px-3 rounded-r-md hover:bg-green-700 transition-all"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatSupport;
