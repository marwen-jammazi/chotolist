package com.chotolist.backend.chat;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    // newest first; we reverse it in the service when we need chronological order
    List<ChatMessage> findAllByOrderByIdDesc(Pageable pageable);
}