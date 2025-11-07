package com.orgo_basket.chatsupport.service;

import com.orgo_basket.chatsupport.entity.ChatMessage;
import com.orgo_basket.chatsupport.repository.ChatMessageRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ChatSupportService {

    private final ChatMessageRepository chatRepo;

    public ChatSupportService(ChatMessageRepository chatRepo) {
        this.chatRepo = chatRepo;
    }

    public ChatMessage saveMessage(ChatMessage msg) {
        return chatRepo.save(msg);
    }

    public List<ChatMessage> getMessages(Long userId, String orderId) {
        return chatRepo.findByUserIdAndOrderIdOrderByTimestamp(userId, orderId);
    }
    
 // Get all active chats for admin (latest message per user/order)
    public List<ChatMessage> getAllChatsForAdmin() {
        List<ChatMessage> allMessages = chatRepo.findAll();

        // Group by userId + orderId and get the latest message for each
        Map<String, ChatMessage> latestMessagesMap = allMessages.stream()
                .collect(Collectors.groupingBy(
                        msg -> msg.getUserId() + "-" + msg.getOrderId(),
                        Collectors.collectingAndThen(
                                Collectors.maxBy((m1, m2) -> m1.getTimestamp().compareTo(m2.getTimestamp())),
                                opt -> opt.get()
                        )
                ));

        // Convert map values to list and sort by timestamp descending
        return latestMessagesMap.values().stream()
                .sorted((m1, m2) -> m2.getTimestamp().compareTo(m1.getTimestamp())) // newest first
                .collect(Collectors.toList());
    }

}
