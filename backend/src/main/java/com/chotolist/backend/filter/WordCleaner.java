package com.chotolist.backend.filter;

import java.util.Collection;
import java.util.Comparator;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class WordCleaner {

    private static final String MASK = "***";

    private WordCleaner() { }

    /** Replaces blocked words/phrases with *** (case-insensitive, whole words only). */
    public static String clean(String text, Collection<String> words) {
        if (text == null || text.isBlank() || words == null || words.isEmpty()) {
            return text;
        }

        String alternation = words.stream()
                .filter(w -> w != null && !w.isBlank())
                .map(String::trim)
                .distinct()
                .sorted(Comparator.comparingInt(String::length).reversed()) // longest first
                .map(Pattern::quote)                                         // treat as literal text
                .collect(Collectors.joining("|"));

        if (alternation.isEmpty()) {
            return text;
        }

        // Not preceded or followed by a letter, digit or underscore.
        Pattern pattern = Pattern.compile(
                "(?<![\\p{L}\\p{N}_])(?:" + alternation + ")(?![\\p{L}\\p{N}_])",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

        return pattern.matcher(text).replaceAll(MASK);
    }
}