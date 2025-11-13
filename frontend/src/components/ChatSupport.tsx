import React, { useState, useEffect, useRef, KeyboardEvent, ChangeEvent } from "react";
import { X, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/Service/axiosInstance";

interface Message {
  sender: "user" | "support";
  text: string;
  time: string;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

const ChatSupport: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [faqList, setFaqList] = useState<FAQ[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Listen for open-chat event
  useEffect(() => {
  const handleOpenChat = () => {
    const storedUserId = Number(localStorage.getItem("userId"));
    const storedOrderId = localStorage.getItem("orderId");
    setUserId(storedUserId);
    setOrderId(storedOrderId);

    // 🧹 Clear old messages when a new chat is opened
    setMessages([]);
    setIsOpen(true);
  };

  window.addEventListener("open-chat", handleOpenChat);
  return () => window.removeEventListener("open-chat", handleOpenChat);
}, []);


  // Fetch messages periodically
  useEffect(() => {
    if (!isOpen || !userId || !orderId) return;
    const fetchMessages = async () => {
      try {
        const res = await axiosInstance.get("/api/chat/messages", {
          params: { userId, orderId },
        });
        setMessages((prev) => {
          const newMessages = res.data.map((msg: any) => ({
            sender: msg.sender === "admin" ? "support" : "user",
            text: msg.message,
            time: msg.timestamp
              ? new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
              : new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
          }));

          // Merge only messages that are not already present
          const allMessages = [...prev];
          newMessages.forEach((m) => {
            if (!allMessages.some((x) => x.text === m.text && x.time === m.time)) {
              allMessages.push(m);
            }
          });

          return allMessages;
        });

      } catch (err) {
        console.error("❌ Error fetching chat messages:", err);
      }
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 2500);
    return () => clearInterval(interval);
  }, [isOpen, userId, orderId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch FAQ list
  useEffect(() => {
    if (!isOpen) return;
    const fetchFAQs = async () => {
      try {
        const res = await axiosInstance.get("/api/chatbot/questions/support");
        setFaqList(res.data);
      } catch (err) {
        console.error("❌ Error fetching FAQs:", err);
      }
    };
    fetchFAQs();
  }, [isOpen]);

  // Send message
  const sendMessage = async () => {
    if (!input.trim() || !userId || !orderId) return;
    const currentTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newMsg: Message = { sender: "user", text: input, time: currentTime };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");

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
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  // When user clicks on FAQ
  const handleFAQClick = (faq: FAQ) => {
    const currentTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    // Show user question
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: faq.question, time: currentTime },
    ]);

    // Show bot answer after 1 sec delay
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: "support", text: faq.answer, time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        },
      ]);
    }, 800);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-20 h-100 right-5 w-80 sm:w-96 bg-white shadow-2xl rounded-2xl border border-green-400 flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-green-600 text-white px-4 py-3">
              <span className="font-semibold">Order Support</span>
              <button onClick={() => setIsOpen(false)} className="hover:text-red-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            
            {/* FAQ Section */}
            {faqList.length > 0 && (
              <div className="bg-green-50 border-b border-green-200 p-3">
                <h3 className="text-green-700 font-semibold text-sm mb-2 text-center">
                  Order Support Questions
                </h3>
                <div className="flex flex-wrap gap-2 justify-center">
                  {faqList.map((faq) => (
                    <button
                      key={faq.id}
                      onClick={() => handleFAQClick(faq)}
                      className="text-xs px-3 py-1 rounded-full border border-green-500 text-green-700 bg-white hover:bg-green-100 transition"
                    >
                      {faq.question}
                    </button>
                  ))}
                </div>
              </div>
            )}


            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-gray-50 p-3 space-y-2">
              {messages.length === 0 ? (
                <p className="text-gray-400 text-center mt-10 text-sm">
                  No messages yet. Start chatting 👋
                </p>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"
                      }`}
                  >
                    <div
                      className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm ${msg.sender === "user"
                        ? "bg-green-100 text-green-900 rounded-br-none"
                        : "bg-white border text-gray-700 rounded-bl-none"
                        }`}
                    >
                      {msg.text}
                      <div className="text-[10px] text-gray-500 mt-1 text-right">
                        {msg.time}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex items-center border-t bg-white p-2">
              <input
                className="flex-1 p-2 rounded-lg border border-gray-300 outline-none text-sm focus:ring-2 focus:ring-green-400"
                placeholder="Type your message..."
                value={input}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={sendMessage}
                className="ml-2 bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatSupport;
