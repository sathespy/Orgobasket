package com.orgo_basket.chatbot.controller;

import com.orgo_basket.chatbot.entity.Chatbot;
import com.orgo_basket.chatbot.entity.Chatbot.ChatbotType;
import com.orgo_basket.chatbot.repository.ChatbotRepository;
import com.orgo_basket.chatbot.service.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/chatbot")
@CrossOrigin(origins = "*")
public class ChatbotController {

    @Autowired
    private ChatbotService chatbotService;
   @Autowired
    private ChatbotRepository chatbotRepository;

    @PostMapping("/add")
    public Chatbot addChat(@RequestBody Chatbot chatbot) {
        return chatbotService.saveChat(chatbot);
    }

    @GetMapping("/all")
    public List<Chatbot> getAllChats() {
        return chatbotService.getAllChats();
    }

    @GetMapping("/{id}")
    public Optional<Chatbot> getChatById(@PathVariable Long id) {
        return chatbotService.getChatById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteChat(@PathVariable Long id) {
        chatbotService.deleteChat(id);
        return "Chatbot entry deleted successfully with id: " + id;
    }
    
    @PutMapping("/update/{id}")
    public Chatbot updateChat(@PathVariable Long id, @RequestBody Chatbot updatedChat) {
        Optional<Chatbot> existingChatOpt = chatbotService.getChatById(id);
        if (existingChatOpt.isPresent()) {
            Chatbot existingChat = existingChatOpt.get();
            existingChat.setQuestion(updatedChat.getQuestion());
            existingChat.setAnswer(updatedChat.getAnswer());
            existingChat.setType(updatedChat.getType());
            return chatbotService.saveChat(existingChat);
        } else {
            throw new RuntimeException("Chatbot entry not found with id: " + id);
        }
    }
    @GetMapping("/questions/multiple")
    public List<Chatbot> getByTypes() {
        return chatbotRepository.findByTypeIn(List.of(Chatbot.ChatbotType.HOME_SUPPORT, Chatbot.ChatbotType.GENERAL));
    }

    
    @GetMapping("/questions/support")
    public List<Chatbot> getOrderAndGeneralQuestions() {
        return chatbotRepository.findByTypeIn(List.of(Chatbot.ChatbotType.ORDER_SUPPORT, Chatbot.ChatbotType.GENERAL));
    }

    
    @PostMapping("/questions")
    public Chatbot addQuestion(@RequestBody Chatbot chatbot) {
        return chatbotRepository.save(chatbot);
    }
}
