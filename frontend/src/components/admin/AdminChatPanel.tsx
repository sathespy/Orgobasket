import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/Service/axiosInstance";
import { formatDistanceToNowStrict, parseISO } from "date-fns";
import { MessageSquare, Users, X, Send } from "lucide-react";
import { fetchUserById } from "@/api/user";
import { User } from "@/api/user";

interface Chat {
  id: number;
  userId: number;
  orderId: string;
  sender: "user" | "admin";
  message: string;
  timestamp: string;
  read?: boolean;
}

const POLL_INTERVAL = 2000;

const AdminChatPanel: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<{ userId: number; orderId: string } | null>(null);
  const [messages, setMessages] = useState<Chat[]>([]);
  const [reply, setReply] = useState("");
  const [isListOpen, setIsListOpen] = useState(true); // used on small screens to toggle list
  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatsIntervalRef = useRef<number | null>(null);
  const messagesIntervalRef = useRef<number | null>(null);
  const [user, setUser] = useState<{
    userId: number;
    name: string;
    email: string;
    phone: string;
    token: string;
  } | null>(null);
  const [users, setUsers] = useState<{ [key: number]: User }>({});


  // --- helpers
  const uniqueChats = useMemo(() => {
    console.log("::::::::::::::::::::", user)
    // keep latest entry per userId-orderId
    const map = new Map<string, Chat>();
    chats.forEach((c) => {
      map.set(`${c.userId}-${c.orderId}`, c);
    });
    // return sorted by latest timestamp desc
    return Array.from(map.values()).sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
  }, [chats]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  // --- load all active chats
  const loadChats = async () => {
    try {
      setLoadingChats(true);
      const res = await axiosInstance.get<Chat[]>("/api/chat/admin/all");
      // assume API returns array of chat messages; update state
      setChats(res.data || []);
      console.log("{{{{{{{{{{{{{{{", res.data)
    } catch (err) {
      console.error("Error loading chats:", err);
    } finally {
      setLoadingChats(false);
    }
  };

  const fetchAndCacheUser = async (userId: number) => {
    if (users[userId]) return users[userId]; // already fetched

    try {
      const user = await fetchUserById(userId); // your existing fetch function
      if (user) setUsers(prev => ({ ...prev, [userId]: user }));
      return user;
    } catch (err) {
      console.error("Failed to fetch user:", err);
      return null;
    }
  };


  // --- load messages for selected chat
  const loadMessages = async (userId: number, orderId: string) => {
    try {
      setLoadingMessages(true);
      const res = await axiosInstance.get<Chat[]>("/api/chat/messages", {
        params: { userId, orderId },
      });
      setMessages(res.data || []);
      // mark chat as read locally
      setChats((prev) =>
        prev.map((c) =>
          c.userId === userId && c.orderId === orderId ? { ...c, read: true } : c
        )
      );
      // scroll after small delay to allow render
      setTimeout(scrollToBottom, 100);
    } catch (err) {
      console.error("Error loading messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // --- open chat: set state + load messages
  const openChat = async (userId: number, orderId: string) => {
  setSelectedChat({ userId, orderId });
  setMessages([]); // clear messages for loading
  await fetchAndCacheUser(userId); // fetch user info
  loadMessages(userId, orderId); // your existing function to load chat messages
};


  // --- send admin reply
  const sendReply = async () => {
    if (!reply.trim() || !selectedChat) return;

    const newMessage: Chat = {
      id: Date.now(),
      userId: selectedChat.userId,
      orderId: selectedChat.orderId,
      sender: "admin",
      message: reply.trim(),
      timestamp: new Date().toISOString(),
      read: true,
    };

    // optimistically render
    setMessages((prev) => [...prev, newMessage]);
    setReply("");
    scrollToBottom();

    try {
      await axiosInstance.post("/api/chat/send", {
        userId: newMessage.userId,
        orderId: newMessage.orderId,
        sender: newMessage.sender,
        message: newMessage.message,
      });
    } catch (err) {
      console.error("Error sending reply:", err);
      // optional: show error toast or mark message as failed
    }
  };

  // --- initial and periodic polling for chats
  useEffect(() => {
    loadChats();
    // clear any existing interval
    if (chatsIntervalRef.current) {
      window.clearInterval(chatsIntervalRef.current);
      chatsIntervalRef.current = null;
    }
    chatsIntervalRef.current = window.setInterval(loadChats, POLL_INTERVAL);
    return () => {
      if (chatsIntervalRef.current) {
        window.clearInterval(chatsIntervalRef.current);
      }
    };
  }, []);

  // --- poll messages for the selected chat
  useEffect(() => {
    // cleanup previous messages interval
    if (messagesIntervalRef.current) {
      window.clearInterval(messagesIntervalRef.current);
      messagesIntervalRef.current = null;
    }

    if (!selectedChat) {
      setMessages([]);
      return;
    }

    // immediate fetch + start polling
    loadMessages(selectedChat.userId, selectedChat.orderId);
    messagesIntervalRef.current = window.setInterval(() => {
      loadMessages(selectedChat.userId, selectedChat.orderId);
    }, POLL_INTERVAL);

    return () => {
      if (messagesIntervalRef.current) {
        window.clearInterval(messagesIntervalRef.current);
      }
    };
  }, [selectedChat]);



  // ensure scroll on message updates
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // allow keyboard send: Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendReply();
    }
  };

  // small helpers for display
  const lastMessagePreview = (userId: number, orderId: string) => {
    const key = `${userId}-${orderId}`;
    const last = chats
      .filter((c) => `${c.userId}-${c.orderId}` === key)
      .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))[0];
    return last ?? null;
  };

  const unreadCount = (userId: number, orderId: string) => {
    // consider user messages only (unread by admin)
    const items = chats.filter(
      (c) => c.userId === userId && c.orderId === orderId && c.sender === "user" && !c.read
    );
    return items.length;
  };

  // responsive: toggle list on mobile
  const toggleList = () => setIsListOpen((s) => !s);

  return (
    <div className="top-20 bottom-10 right-10 left-70 fixed top: 0 right: 0 bottom: 0 left: 0 flex flex-col md:flex-row bg-gray-50">
      {/* Header for small screens */}
      <div className="md:hidden flex items-center justify-between px-3 py-2 bg-white border-b">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-green-600" />
          <h3 className="text-sm font-semibold text-green-700">Admin Chat</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleList}
            aria-expanded={isListOpen}
            className="px-2 py-1 rounded-md text-sm bg-green-50 text-green-700 border border-green-100"
          >
            {isListOpen ? "Hide List" : "Show List"}
          </button>
        </div>
      </div>

      {/* Left: Chat list */}
      <aside
        className={`bg-white border-r md:w-1/3 w-full md:block transition-all ${isListOpen ? "block" : "hidden"
          }`}
        aria-label="Active chats"
      >
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-green-600" />
            <h4 className="font-semibold text-green-800">Active Chats</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadChats}
              title="Refresh"
              className="text-sm px-2 py-1 rounded-md border text-gray-600 hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="p-3 overflow-y-auto h-[calc(100vh-120px)]">
          {/* {loadingChats && (
            <div className="text-sm text-gray-500 p-3">Loading chats...</div>
          )} */}

          {uniqueChats.length === 0 && !loadingChats && (
            <div className="text-sm text-gray-500 text-center p-6">
              No active chats yet.
            </div>
          )}

          <ul className="space-y-2">
            {uniqueChats.map((c) => {
              const key = `${c.userId}-${c.orderId}`;
              const last = lastMessagePreview(c.userId, c.orderId);
              const unread = unreadCount(c.userId, c.orderId);
              return (
                <li key={key}>
                  <button
                    onClick={() => openChat(c.userId, c.orderId)}
                    className={`w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors ${selectedChat?.userId === c.userId &&
                      selectedChat?.orderId === c.orderId
                      ? "bg-green-50 border border-green-200"
                      : "hover:bg-gray-50"
                      }`}
                  >
                    {/* avatar */}
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-semibold">
                      U{c.userId}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {user ? user.name : `User #${c.userId}`}
                        </div>

                        <div className="text-xs text-gray-400">
                          {last ? formatDistanceToNowStrict(parseISO(last.timestamp), { addSuffix: true }) : ""}
                        </div>
                      </div>

                      <div className="text-sm font-medium text-gray-800 truncate">
                        {users[c.userId]?.name || `User #${c.userId}`}
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="text-xs text-gray-400">Order #{c.orderId}</div>
                        {/* {unread > 0 && (
                          <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs">
                            {unread}
                          </span>
                        )} */}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Right: Chat window */}
      <main className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <div className="rounded-full w-9 h-9 bg-green-100 flex items-center justify-center text-green-700 font-semibold">
              {selectedChat ? `U${selectedChat.userId}` : <MessageSquare className="w-5 h-5 text-green-600" />}
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-800">
                {selectedChat
                  ? users[selectedChat.userId]?.name || `User #${selectedChat.userId}`
                  : "No chat selected"}
              </div>

              <div className="text-xs text-gray-500">
                {selectedChat ? `Order #${selectedChat.orderId}` : "Select a chat from the list"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setSelectedChat(null); setMessages([]); setIsListOpen(true); }}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1 text-sm border rounded-md hover:bg-gray-50"
            >
              <X className="w-4 h-4" /> Close
            </button>
          </div>
        </div>

        {/* messages container */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {!selectedChat ? (
            <div className="h-full flex items-center justify-center text-gray-400">
              Select a chat to view messages
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-3">
              {messages.length === 0 ? (
                <div className="text-sm text-gray-500 text-center py-8">No messages for this chat</div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === "admin" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl shadow-sm text-sm ${m.sender === "admin"
                        ? "bg-green-100 text-green-900 rounded-br-none"
                        : "bg-white border text-gray-800 rounded-bl-none"
                        }`}
                    >
                      <div>{m.message}</div>
                      <div className="text-xs text-gray-400 mt-1 text-right">
                        {formatDistanceToNowStrict(parseISO(m.timestamp), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* input area */}
        <div className="p-3 border-t bg-white">
          <div className="max-w-3xl mx-auto flex gap-2">
            <input
              type="text"
              placeholder={selectedChat ? "Type your reply..." : "Select a chat to reply"}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!selectedChat}
              className="flex-1 px-3 py-2 border rounded-l-md focus:outline-none focus:ring-1 focus:ring-green-400 disabled:opacity-60"
            />
            <button
              onClick={sendReply}
              disabled={!selectedChat || !reply.trim()}
              className="bg-green-600 hover:bg-green-700 text-white px-3 rounded-r-md flex items-center gap-2 disabled:opacity-60"
              aria-label="Send reply"
            >
              <Send className="w-4 h-4" /> <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminChatPanel;
