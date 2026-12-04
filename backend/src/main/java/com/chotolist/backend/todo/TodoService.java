package com.chotolist.backend.todo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.chotolist.backend.todo.TodoDtos.*;

@Service
public class TodoService {

    private final TodoRepository repository;

    public TodoService(TodoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TodoResponse> list() {
        return repository.findAllByOrderByCreatedAtAsc().stream()
                .map(TodoResponse::from)
                .toList();
    }

    @Transactional
    public TodoResponse create(CreateTodoRequest request) {
        Todo todo = new Todo(request.title().trim(), request.dueDate());
        return TodoResponse.from(repository.save(todo));
    }

    @Transactional
    public TodoResponse update(Long id, UpdateTodoRequest request) {
        Todo todo = find(id);
        if (request.title() != null) todo.setTitle(request.title().trim());
        if (request.done() != null) todo.setDone(request.done());
        return TodoResponse.from(todo);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
    }

    private Todo find(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Todo " + id + " not found"));
    }
}