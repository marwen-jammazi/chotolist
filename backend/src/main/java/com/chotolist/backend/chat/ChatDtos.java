package com.chotolist.backend.chat;

import com.chotolist.backend.todo.TodoDtos.TodoResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public class ChatDtos {

    public record ChatRequest(
            @NotBlank @Size(max = 2000) String message) { }

    public record ChatResponse(
            String userMessage,
            String reply,
            List<TodoResponse> newTodos) { }

    public record MessageResponse(Long id, String role, String content) {
        public static MessageResponse from(ChatMessage m) {
            return new MessageResponse(m.getId(), m.getRole().name().toLowerCase(), m.getContent());
        }
    }
}