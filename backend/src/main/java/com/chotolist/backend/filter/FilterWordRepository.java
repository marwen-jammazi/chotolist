package com.chotolist.backend.filter;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FilterWordRepository extends JpaRepository<FilterWord, Long> {
    List<FilterWord> findAllByOrderByWordAsc();
    boolean existsByWord(String word);
}