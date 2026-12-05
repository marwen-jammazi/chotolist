package com.chotolist.backend.chat;

import com.chotolist.backend.filter.WordFilterService;
import com.chotolist.backend.todo.TodoDtos.CreateTodoRequest;
import com.chotolist.backend.todo.TodoDtos.TodoResponse;
import com.chotolist.backend.todo.TodoService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static com.chotolist.backend.chat.ChatDtos.*;

@Service
public class ChatService {

    private static final int HISTORY_FOR_AI = 20;
    private static final int HISTORY_FOR_UI = 50;

    private final ChatMessageRepository messages;
    private final WordFilterService wordFilter;
    private final AiClient ai;
    private final TodoService todoService;

    public ChatService(ChatMessageRepository messages,
                       WordFilterService wordFilter,
                       AiClient ai,
                       TodoService todoService) {
        this.messages = messages;
        this.wordFilter = wordFilter;
        this.ai = ai;
        this.todoService = todoService;
    }

    // Deliberately NOT @Transactional: we don't want a database transaction
    // held open while waiting on slow HTTP calls. Each save is its own transaction.
    public ChatResponse chat(ChatRequest request) {
        String message = wordFilter.clean(request.message().trim());

        List<AiClient.HistoryItem> history = loadHistory();
        String reply = ai.chat(message, history);

        List<TodoResponse> newTodos = createTodos(message);

        // Saved only after success, so a failed AI call leaves no half-finished chat.
        messages.save(new ChatMessage(ChatMessage.Role.USER, message));
        messages.save(new ChatMessage(ChatMessage.Role.ASSISTANT, truncate(reply, 20000)));

        return new ChatResponse(message, reply, newTodos);    }

    public List<MessageResponse> history() {
        return chronological(HISTORY_FOR_UI).stream()
                .map(MessageResponse::from)
                .toList();
    }

    public void clearHistory() {
        messages.deleteAll();
    }

    private List<AiClient.HistoryItem> loadHistory() {
        return chronological(HISTORY_FOR_AI).stream()
                .map(m -> new AiClient.HistoryItem(m.getRole().name().toLowerCase(), m.getContent()))
                .toList();
    }

    private List<ChatMessage> chronological(int limit) {
        List<ChatMessage> list = new ArrayList<>(
                messages.findAllByOrderByIdDesc(PageRequest.of(0, limit)));
        Collections.reverse(list);
        return list;
    }

    private List<TodoResponse> createTodos(String message) {
        List<TodoResponse> created = new ArrayList<>();

        for (AiClient.ExtractedTask task : ai.extractTasks(message)) {
            if (task == null || task.title() == null || task.title().isBlank()) continue;

            created.add(todoService.create(new CreateTodoRequest(
                    truncate(task.title().trim(), 200),
                    parseDate(task.dueDate()))));
        }
        return created;
    }

    private static LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) return null;
        try {
            return LocalDate.parse(value);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    private static String truncate(String text, int max) {
        return text.length() <= max ? text : text.substring(0, max);
    }
}