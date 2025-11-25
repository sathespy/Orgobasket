// ChatBot.tsx
import React, { useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Animated,
    Easing,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import axiosInstance from "../api/axiosInstance";
import { COLORS, FONTS, SPACING, SIZES, SHADOWS } from "../theme";

type FAQ = {
    id: number;
    q: string;
    a: string;
};

type Msg = {
    id: string;
    sender: "bot" | "user";
    text: string;
    type?: "text" | "faq";
    options?: FAQ[];
};

const makeId = (pref = "") =>
    pref + Math.random().toString(36).substring(2, 9);

export default function ChatBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    // Animation state
    const slideAnim = useRef(new Animated.Value(0)).current; // 0 closed -> 1 open

    // Scroll ref
    const scrollRef = useRef<ScrollView | null>(null);

    useEffect(() => {
        fetchFAQs();
    }, []);

    useEffect(() => {
        // animate open/close
        Animated.timing(slideAnim, {
            toValue: isOpen ? 1 : 0,
            duration: 260,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start();
    }, [isOpen, slideAnim]);

    useEffect(() => {
        // auto-scroll to end when messages change
        setTimeout(() => {
            if (scrollRef.current) {
                try {
                    scrollRef.current.scrollToEnd({ animated: true });
                } catch (e) {
                    // ignore
                }
            }
        }, 80);
    }, [messages, isTyping]);

    const fetchFAQs = async () => {
        try {
            const res = await axiosInstance.get("/api/chatbot/questions/multiple");
            // res.data assumed to be array of Chatbot entities
            const formatted: FAQ[] = (res.data || []).map((it: any) => ({
                id: it.id,
                q: it.question,
                a: it.answer,
            }));
            setFaqs(formatted);

            // initial messages
            const welcome: Msg[] = [
                {
                    id: makeId("bot_"),
                    sender: "bot",
                    text: "👋 Hi! I’m OrgoBot — your grocery assistant.",
                    type: "text",
                },
                {
                    id: makeId("bot_"),
                    sender: "bot",
                    text: "Here are some common questions you can ask:",
                    type: "faq",
                    options: formatted,
                },
            ];
            setMessages(welcome);
        } catch (err) {
            console.error("Failed to fetch FAQs:", err);
            setMessages([
                {
                    id: makeId("bot_"),
                    sender: "bot",
                    text:
                        "⚠️ Sorry, I couldn't load FAQs. Please check your network and try again.",
                    type: "text",
                },
            ]);
        }
    };

    const sendUserMessage = (text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        const userMsg: Msg = {
            id: makeId("user_"),
            sender: "user",
            text: trimmed,
            type: "text",
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        // simulate typing and reply
        handleBotReply(trimmed);
    };

    const handleBotReply = (userText: string) => {
        setIsTyping(true);

        // small delay to simulate processing
        setTimeout(() => {
            // find exact or case-insensitive match in faqs.q
            const found = faqs.find((f) => f.q.trim().toLowerCase() === userText.trim().toLowerCase());

            let replyText = "";

            if (found) {
                replyText = found.a || "Sorry, no answer available for that question.";
            } else {
                // try fuzzy match: check if user text contains faq words
                const lower = userText.toLowerCase();
                const fuzzy = faqs.find((f) => {
                    const q = (f.q || "").toLowerCase();
                    // if any significant word from q is inside user text
                    const words = q.split(/\s+/).filter(w => w.length > 3);
                    return words.some(w => lower.includes(w));
                });
                if (fuzzy) {
                    replyText = fuzzy.a;
                } else {
                    replyText =
                        "Thanks for your question! Our team will get back to you soon. 😊";
                }
            }

            const botMsg: Msg = {
                id: makeId("bot_"),
                sender: "bot",
                text: replyText,
                type: "text",
            };

            setMessages((prev) => [...prev, botMsg]);
            setIsTyping(false);
        }, 700);
    };

    const handleFAQPress = (faq: FAQ) => {
        // when user taps a FAQ button, send that question as user message
        sendUserMessage(faq.q);
    };

    // Animated translateY values
    const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [400, 0], // slide up
    });

    return (
        <>
            {/* Floating Chat Button */}
            {!isOpen && (
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => setIsOpen(true)}
                    style={styles.fabButton}
                >
                    <Icon
                        name="message-processing-outline"
                        size={22}
                        color={COLORS.white}
                    />
                </TouchableOpacity>
            )}


            {/* Chat Panel */}
            { /* Using Animated.View positioned absolute */}
            <Animated.View
                pointerEvents={isOpen ? "auto" : "none"}
                style={[
                    styles.chatContainer,
                    {
                        transform: [{ translateY }],
                        opacity: slideAnim,
                    },
                ]}
            >
                <View style={styles.header}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                        <Icon name="robot" size={18} color={COLORS.white} />
                        <Text style={styles.headerTitle}>OrgoBot Assistant</Text>
                    </View>

                    <TouchableOpacity onPress={() => setIsOpen(false)} style={styles.headerClose}>
                        <Icon name="close" size={18} color={COLORS.white} />
                    </TouchableOpacity>
                </View>

                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={{ flex: 1 }}
                >
                    <ScrollView
                        ref={scrollRef}
                        contentContainerStyle={styles.messagesArea}
                        keyboardShouldPersistTaps="handled"
                    >
                        {messages.map((m) => (
                            <View
                                key={m.id}
                                style={[
                                    styles.messageRow,
                                    m.sender === "user" ? styles.userRow : styles.botRow,
                                ]}
                            >
                                <View
                                    style={[
                                        styles.messageBubble,
                                        m.sender === "user" ? styles.userBubble : styles.botBubble,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.messageText,
                                            m.sender === "user" ? styles.userText : styles.botText,
                                        ]}
                                    >
                                        {m.text}
                                    </Text>

                                    {m.type === "faq" && m.options && m.options.length > 0 && (
                                        <View style={styles.faqList}>
                                            {m.options.slice(0, 6).map((opt) => (
                                                <TouchableOpacity
                                                    key={opt.id}
                                                    onPress={() => handleFAQPress(opt)}
                                                    style={styles.faqButton}
                                                >
                                                    <Text style={styles.faqButtonText} numberOfLines={1}>
                                                        {opt.q}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}

                        {isTyping && (
                            <View style={[styles.messageRow, styles.botRow]}>
                                <View style={[styles.messageBubble, styles.botBubble]}>
                                    <Text style={styles.typingText}>OrgoBot is typing...</Text>
                                </View>
                            </View>
                        )}
                    </ScrollView>

                    {/* Input area */}
                    <View style={styles.inputBar}>
                        <TextInput
                            value={input}
                            onChangeText={setInput}
                            placeholder="Type your message..."
                            placeholderTextColor={COLORS.textSecondary}
                            style={styles.input}
                            returnKeyType="send"
                            onSubmitEditing={() => {
                                sendUserMessage(input);
                            }}
                        />
                        <TouchableOpacity
                            onPress={() => sendUserMessage(input)}
                            style={styles.sendButton}
                        >
                            <Icon name="send" size={18} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Animated.View>
        </>
    );
}

const styles = StyleSheet.create({
    fabButton: {
        position: "absolute",
        right: 18,
        bottom: 100, // keep above FloatingCartButton (adjust if needed)
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        justifyContent: "center",
        alignItems: "center",
        ...SHADOWS.small,
        zIndex: 60,
    },
    chatContainer: {
        position: "absolute",
        right: 12,
        bottom: 16,
        width: 320,
        maxHeight: 520,
        height: 520,
        borderRadius: 16,
        backgroundColor: COLORS.white,
        overflow: "hidden",
        ...SHADOWS.small,
        zIndex: 59,
    },
    header: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    headerTitle: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: "600",
    },
    headerClose: {
        padding: 6,
        borderRadius: 20,
        opacity: 0.95,
    },
    messagesArea: {
        padding: SPACING.md,
        paddingBottom: 12,
    },
    messageRow: {
        marginVertical: 6,
        flexDirection: "row",
    },
    botRow: {
        justifyContent: "flex-start",
    },
    userRow: {
        justifyContent: "flex-end",
    },
    messageBubble: {
        maxWidth: "82%",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    botBubble: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: "#eee",
        borderBottomLeftRadius: 4,
    },
    userBubble: {
        backgroundColor: COLORS.primary,
        borderBottomRightRadius: 4,
    },
    messageText: {
        fontSize: 13,
        lineHeight: 18,
    },
    botText: {
        color: COLORS.text,
    },
    userText: {
        color: COLORS.white,
    },
    faqList: {
        marginTop: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    faqButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primary + "12",
        marginRight: 8,
        marginTop: 6,
    },
    faqButtonText: {
        fontSize: 12,
        color: COLORS.primary,
        maxWidth: 180,
    },
    typingText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontStyle: "italic",
    },
    inputBar: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xs,
        borderTopWidth: 1,
        borderColor: "#eee",
        backgroundColor: COLORS.white,
    },
    input: {
        flex: 1,
        height: 42,
        paddingHorizontal: SPACING.md,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: "#eee",
        backgroundColor: "#fafafa",
        color: COLORS.text,
        ...Platform.select({
            ios: { paddingVertical: 10 },
            android: { paddingVertical: 6 },
        }),
    },
    sendButton: {
        marginLeft: SPACING.sm,
        backgroundColor: COLORS.primary,
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: "center",
        alignItems: "center",
    },
});
