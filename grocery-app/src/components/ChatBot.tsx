import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import axiosInstance from "@/Service/axiosInstance";

type Message = {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
  type?: "text" | "faq";
  options?: { id: number; q: string }[];
};

const makeId = (prefix = "") => prefix + Math.random().toString(36).substring(2, 9);
const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [faqList, setFaqList] = useState<{ id: number; q: string; a: string }[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll when messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isTyping]);

  // Fetch backend FAQs on load
  useEffect(() => {
    fetchFAQs();
  }, []);

  const fetchFAQs = async () => {
    try {
      const res = await axiosInstance.get("/api/chatbot/all");
      const formatted = res.data.map((item: any) => ({
        id: item.id,
        q: item.question,
        a: item.answer,
      }));
      setFaqList(formatted);

      // Initial bot welcome message
      setMessages([
        {
          id: makeId("bot_"),
          sender: "bot",
          text: "👋 Hi! I’m OrgoBot — your grocery assistant.",
          time: nowTime(),
          type: "text",
        },
        {
          id: makeId("bot_"),
          sender: "bot",
          text: "Here are some common questions you can ask:",
          time: nowTime(),
          type: "faq",
          options: formatted,
        },
      ]);
    } catch (error) {
      console.error("❌ Failed to fetch chatbot data:", error);
      setMessages([
        {
          id: makeId("bot_"),
          sender: "bot",
          text: "⚠️ Sorry, I couldn't load FAQs. Please try again later.",
          time: nowTime(),
          type: "text",
        },
      ]);
    }
  };

  // Handle sending user messages
  const handleSend = (text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText) return;

    setMessages((prev) => [
      ...prev,
      { id: makeId("user_"), sender: "user", text: messageText, time: nowTime() },
    ]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const foundFAQ = faqList.find(
        (f) => f.q.toLowerCase() === messageText.toLowerCase()
      );
      const botReply = foundFAQ
        ? foundFAQ.a
        : "Thanks for your question! Our team will get back to you soon. 😊";

      setMessages((prev) => [
        ...prev,
        { id: makeId("bot_"), sender: "bot", text: botReply, time: nowTime() },
      ]);
      setIsTyping(false);
    }, 800);
  };

  const handleFAQClick = (faqId: number) => {
    const faq = faqList.find((f) => f.id === faqId);
    if (faq) handleSend(faq.q);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-indigo-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-50"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-80 sm:w-96 h-[520px] bg-white border border-gray-200 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] z-50 flex flex-col overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white p-4 rounded-t-2xl flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-yellow-300 animate-spin-slow" />
              <span className="font-semibold text-sm tracking-wide">
                OrgoBot Assistant
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/10 p-1 rounded-full transition"
            >
              <X size={16} />
            </button>
          </div>

          {/* Message Area */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white space-y-3 scroll-smooth custom-scrollbar"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`p-3 rounded-2xl shadow-sm max-w-[80%] text-sm ${
                    msg.sender === "user"
                      ? "ml-auto bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-none"
                      : "bg-white border border-gray-200 text-gray-900 rounded-bl-none"
                  }`}
                >
                  <div>{msg.text}</div>

                  {msg.type === "faq" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.options?.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => handleFAQClick(opt.id)}
                          className="text-xs px-3 py-1 rounded-full border border-blue-400 text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
                        >
                          {opt.q}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="text-[10px] mt-1 opacity-50 text-right">
                    {msg.time}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing animation */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border px-3 py-2 rounded-xl text-sm text-gray-600 shadow-sm animate-pulse">
                  OrgoBot is typing<span className="animate-bounce">...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Field */}
          <div className="p-3 border-t bg-white flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              onClick={() => handleSend()}
              className="bg-gradient-to-r from-blue-600 to-indigo-500 text-white p-2 rounded-full hover:scale-110 transition-transform"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
