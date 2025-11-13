package com.orgo_basket.chatbot.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chatbot")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Chatbot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String question;

    private String answer;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private ChatbotType type; 
    
    
    public enum ChatbotType {
        ORDER_SUPPORT,
        GENERAL,
        HOME_SUPPORT
    }
}
