package com.chotolist.backend.todo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class TodoDtos {

    public record CreateTodoRequest(
            @NotBlank @Size(max = 200) String title,
            LocalDate dueDate) { }

    public record UpdateTodoRequest(
            @Size(min = 1, max = 200) String title,
            Boolean done) { }

    public record TodoResponse(Long id, String title, boolean done, LocalDate dueDate) {
        public static TodoResponse from(Todo t) {
            return new TodoResponse(t.getId(), t.getTitle(), t.isDone(), t.getDueDate());
        }
    }
}