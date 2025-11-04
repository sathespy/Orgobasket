package com.orgo_basket.chatbot.service;

import com.orgo_basket.chatbot.entity.Chatbot;
import com.orgo_basket.chatbot.repository.ChatbotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ChatbotService {

    @Autowired
    private ChatbotRepository chatbotRepository;

    public Chatbot saveChat(Chatbot chatbot) {
        return chatbotRepository.save(chatbot);
    }

    public List<Chatbot> getAllChats() {
        return chatbotRepository.findAll();
    }

    public Optional<Chatbot> getChatById(Long id) {
        return chatbotRepository.findById(id);
    }

    public void deleteChat(Long id) {
        chatbotRepository.deleteById(id);
    }
    
    public Chatbot updateChat(Long id, Chatbot updatedChat) {
        Optional<Chatbot> existingChatOpt = chatbotRepository.findById(id);
        if (existingChatOpt.isPresent()) {
            Chatbot existingChat = existingChatOpt.get();
            existingChat.setQuestion(updatedChat.getQuestion());
            existingChat.setAnswer(updatedChat.getAnswer());
            return chatbotRepository.save(existingChat);
        } else {
            throw new RuntimeException("Chatbot entry not found with id: " + id);
        }
    }
}
