package ru.hse.demo;

import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class NoteRepository {
    private static final RowMapper<Note> NOTE_MAPPER = (row, index) -> new Note(
        row.getLong("id"),
        row.getString("text"),
        row.getObject("created_at", OffsetDateTime.class).toInstant()
    );

    private final JdbcTemplate jdbc;

    public NoteRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Note> findLatest() {
        return jdbc.query("""
            SELECT id, text, created_at
            FROM notes
            ORDER BY id DESC
            LIMIT 20
            """, NOTE_MAPPER);
    }

    public Note insert(String text) {
        return jdbc.queryForObject("""
            INSERT INTO notes (text)
            VALUES (?)
            RETURNING id, text, created_at
            """, NOTE_MAPPER, text);
    }
}
