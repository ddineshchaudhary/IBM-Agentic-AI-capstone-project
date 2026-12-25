package com.bookworm.controller;

import com.bookworm.entity.Book;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.BookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/books")
public class BookController {

    @Autowired
    private BookService bookService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    public ResponseEntity<List<Book>> getBooks(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String format,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(bookService.getAll(categoryId, format, language, minPrice, maxPrice, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBook(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(bookService.getById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/featured")
    public ResponseEntity<List<Book>> getFeatured() {
        return ResponseEntity.ok(bookService.getFeatured());
    }

    @GetMapping("/bestsellers")
    public ResponseEntity<List<Book>> getBestsellers() {
        return ResponseEntity.ok(bookService.getBestsellers());
    }

    @GetMapping("/new-launches")
    public ResponseEntity<List<Book>> getNewLaunches() {
        return ResponseEntity.ok(bookService.getNewLaunches());
    }

    @GetMapping("/related/{bookId}")
    public ResponseEntity<List<Book>> getRelated(@PathVariable Long bookId) {
        return ResponseEntity.ok(bookService.getRelated(bookId));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<Book>> getRecommended(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                Long userId = jwtUtil.extractUserId(authHeader.substring(7));
                return ResponseEntity.ok(bookService.getRecommended(userId));
            } catch (Exception ignored) {
            }
        }
        return ResponseEntity.ok(bookService.getFeatured());
    }

    @GetMapping("/authors")
    public ResponseEntity<List<String>> getAuthors() {
        return ResponseEntity.ok(bookService.getAllAuthors());
    }

    @GetMapping("/by-author")
    public ResponseEntity<List<Book>> getBooksByAuthor(@RequestParam String author) {
        return ResponseEntity.ok(bookService.getBooksByAuthor(author));
    }
}
