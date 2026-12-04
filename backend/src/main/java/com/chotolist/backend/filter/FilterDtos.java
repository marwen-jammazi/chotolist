package com.chotolist.backend.filter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class FilterDtos {

    public record CreateFilterWordRequest(
            @NotBlank @Size(max = 50) String word) { }

    public record FilterWordResponse(Long id, String word) {
        public static FilterWordResponse from(FilterWord w) {
            return new FilterWordResponse(w.getId(), w.getWord());
        }
    }

    public record PreviewRequest(
            @NotBlank @Size(max = 2000) String text) { }

    public record PreviewResponse(String text) { }
}