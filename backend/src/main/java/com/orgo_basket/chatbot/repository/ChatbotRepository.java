package com.orgo_basket.chatbot.repository;

import com.orgo_basket.chatbot.entity.Chatbot;
import com.orgo_basket.chatbot.entity.Chatbot.ChatbotType;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ChatbotRepository extends JpaRepository<Chatbot, Long> {
	List<Chatbot> findByTypeIn(List<Chatbot.ChatbotType> types);
	

}
