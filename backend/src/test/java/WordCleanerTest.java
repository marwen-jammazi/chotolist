import com.chotolist.backend.filter.WordCleaner;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class WordCleanerTest {

    private static final List<String> WORDS = List.of("banana", "ass");

    @Test
    void replacesBlockedWord() {
        assertEquals("I love *** bread", WordCleaner.clean("I love banana bread", WORDS));
    }

    @Test
    void ignoresCase() {
        assertEquals("*** and ***", WordCleaner.clean("BANANA and Banana", WORDS));
    }

    @Test
    void doesNotTouchWordsContainingABlockedWord() {
        assertEquals("my class passed", WordCleaner.clean("my class passed", WORDS));
    }

    @Test
    void handlesPunctuationAroundWords() {
        assertEquals("***, ***! (***)", WordCleaner.clean("banana, ass! (banana)", WORDS));
    }

    @Test
    void blocksPhrases() {
        assertEquals("that is *** really",
                WordCleaner.clean("that is bad word really", List.of("bad word")));
    }

    @Test
    void treatsSpecialCharactersLiterally() {
        assertEquals("I use ***", WordCleaner.clean("I use c++", List.of("c++")));
    }

    @Test
    void emptyWordListReturnsOriginal() {
        assertEquals("hello banana", WordCleaner.clean("hello banana", List.of()));
    }

    @Test
    void nullOrBlankTextIsReturnedAsIs() {
        assertNull(WordCleaner.clean(null, WORDS));
        assertEquals("  ", WordCleaner.clean("  ", WORDS));
    }
}