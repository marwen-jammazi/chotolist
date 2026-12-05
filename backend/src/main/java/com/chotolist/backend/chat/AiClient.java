package com.chotolist.backend.chat;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Component
public class AiClient {

    private static final Logger log = LoggerFactory.getLogger(AiClient.class);

    public record HistoryItem(String role, String content) { }
    public record ExtractedTask(String title, String dueDate) { }

    record ChatBody(String message, List<HistoryItem> history) { }
    record ChatReply(String reply) { }
    record ExtractBody(String message) { }
    record ExtractReply(List<ExtractedTask> tasks) { }

    private final RestClient client;

    public AiClient(RestClient aiRestClient) {
        this.client = aiRestClient;
    }

    /** The reply is essential, so failures here are reported to the caller. */
    public String chat(String message, List<HistoryItem> history) {
        try {
            ChatReply body = client.post()
                    .uri("/chat")
                    .body(new ChatBody(message, history))
                    .retrieve()
                    .body(ChatReply.class);

            if (body == null || body.reply() == null || body.reply().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The AI returned an empty reply.");
            }
            return body.reply();

        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "The free AI limit was reached. Please wait a minute and try again.");
        } catch (RestClientException e) {
            log.error("AI chat call failed: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The AI service is unavailable. Please try again.");
        }
    }

    /** Task extraction is a bonus, so failures are logged and return no tasks. */
    public List<ExtractedTask> extractTasks(String message) {
        try {
            ExtractReply body = client.post()
                    .uri("/extract-tasks")
                    .body(new ExtractBody(message))
                    .retrieve()
                    .body(ExtractReply.class);

            return (body == null || body.tasks() == null) ? List.of() : body.tasks();

        } catch (RestClientException e) {
            log.warn("Task extraction failed, continuing without tasks: {}", e.getMessage());
            return List.of();
        }
    }
}