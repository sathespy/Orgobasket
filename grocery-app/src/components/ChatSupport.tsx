import React, { useState, KeyboardEvent, ChangeEvent, useEffect } from "react";

interface Message {
  sender: "user" | "support";
  text: string;
}

// ✅ Allow global chat toggle using a custom event
const ChatSupport: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");

  const toggleChat = () => setIsOpen((prev) => !prev);
  const openChat = () => setIsOpen(true);

  useEffect(() => {
    // ✅ Listen for global "open-chat" event
    const handleOpenChat = () => openChat();
    window.addEventListener("open-chat", handleOpenChat);
    return () => window.removeEventListener("open-chat", handleOpenChat);
  }, []);

  const sendMessage = (): void => {
    if (!input.trim()) return;

    const newMsg: Message = { sender: "user", text: input };
    setMessages((prev) => [...prev, newMsg]);

    // Simple auto-reply logic
    let reply = "Thank you for your message! We'll check your order.";
    const lower = input.toLowerCase();

    if (lower.includes("pending"))
      reply = "Your order is currently being processed.";
    else if (lower.includes("deliver"))
      reply = "Your order will be delivered soon!";
    else if (lower.includes("problem"))
      reply = "Please describe your problem. We'll assist you.";

    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: "support", text: reply }]);
    }, 800);

    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") sendMessage();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setInput(e.target.value);
  };

  return (
    <div>
      {/* Floating chat button */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 bg-green-600 text-white px-4 py-3 rounded-full shadow-lg z-50"
      >
        💬 Support
      </button>

      {/* Chat box */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-80 bg-white shadow-lg rounded-xl border border-green-400 p-3 z-50">
          <div className="font-bold text-green-700 mb-2">Order Support</div>
          <div className="h-56 overflow-y-auto border p-2 rounded-md mb-2">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-2 my-1 rounded-lg ${
                  msg.sender === "user"
                    ? "bg-green-100 text-right"
                    : "bg-gray-100 text-left"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <div className="flex">
            <input
              className="border rounded-l-md p-2 flex-1 outline-none"
              placeholder="Type your message..."
              value={input}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
            <button
              className="bg-green-600 text-white px-3 rounded-r-md"
              onClick={sendMessage}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSupport;
