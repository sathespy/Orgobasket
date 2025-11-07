package com.orgo_basket.chatsupport.repository;

import com.orgo_basket.chatsupport.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByUserIdAndOrderIdOrderByTimestamp(Long userId, String orderId);
    List<ChatMessage> findByUserIdOrderByTimestampDesc(Long userId);
}
