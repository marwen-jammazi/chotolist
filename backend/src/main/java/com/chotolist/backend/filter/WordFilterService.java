package com.chotolist.backend.filter;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

import static com.chotolist.backend.filter.FilterDtos.*;

@Service
public class WordFilterService {

    private final FilterWordRepository repository;

    public WordFilterService(FilterWordRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<FilterWordResponse> list() {
        return repository.findAllByOrderByWordAsc().stream()
                .map(FilterWordResponse::from)
                .toList();
    }

    @Transactional
    public FilterWordResponse add(CreateFilterWordRequest request) {
        String word = normalize(request.word());

        if (repository.existsByWord(word)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "\"" + word + "\" is already blocked");
        }
        return FilterWordResponse.from(repository.save(new FilterWord(word)));
    }

    @Transactional
    public void delete(Long id) {
        FilterWord word = repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Filter word " + id + " not found"));
        repository.delete(word);
    }

    /** Used by the chat pipeline in Phase 5. */
    @Transactional(readOnly = true)
    public String clean(String text) {
        List<String> words = repository.findAll().stream()
                .map(FilterWord::getWord)
                .toList();
        return WordCleaner.clean(text, words);
    }

    private static String normalize(String raw) {
        return raw.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }
}