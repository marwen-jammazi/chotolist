package com.chotolist.backend.filter;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.chotolist.backend.filter.FilterDtos.*;

@RestController
@RequestMapping("/api/filter-words")
public class FilterWordController {

    private final WordFilterService service;

    public FilterWordController(WordFilterService service) {
        this.service = service;
    }

    @GetMapping
    public List<FilterWordResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FilterWordResponse add(@Valid @RequestBody CreateFilterWordRequest request) {
        return service.add(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    /** Lets you see what the filter does to a text. Handy for testing. */
    @PostMapping("/preview")
    public PreviewResponse preview(@Valid @RequestBody PreviewRequest request) {
        return new PreviewResponse(service.clean(request.text()));
    }
}