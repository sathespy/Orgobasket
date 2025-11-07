package com.orgo_basket.chatsupport.controller;

import com.orgo_basket.chatsupport.entity.ChatMessage;
import com.orgo_basket.chatsupport.service.ChatSupportService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/chat")
public class ChatSupportController {

    private final ChatSupportService chatService;

    public ChatSupportController(ChatSupportService chatService) {
        this.chatService = chatService;
    }

    // ✅ Save message (from user or admin)
    @PostMapping("/send")
    public ChatMessage sendMessage(@RequestBody ChatMessage msg) {
        return chatService.saveMessage(msg);
    }

    // ✅ Get all messages by user & order
    @GetMapping("/messages")
    public List<ChatMessage> getMessages(
            @RequestParam Long userId,
            @RequestParam String orderId
    ) {
        return chatService.getMessages(userId, orderId);
    }
    @GetMapping("/admin/all")
    public List<ChatMessage> getAllChatsForAdmin() {
        return chatService.getAllChatsForAdmin();
    }
    
}
