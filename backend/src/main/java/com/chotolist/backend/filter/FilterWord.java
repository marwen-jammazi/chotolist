package com.chotolist.backend.filter;

import jakarta.persistence.*;

@Entity
@Table(name="filter-words",uniqueConstraints = @UniqueConstraint(columnNames = "word"))
public class FilterWord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id ;
    @Column(nullable = false,length = 50)
    private String word ;
    protected FilterWord(){}

    public FilterWord(String word) {
        this.word = word;
    }

    public Long getId() { return id; }
    public String getWord() { return word; }

}
