package com.bookworm.service;

import com.bookworm.entity.Book;
import com.bookworm.entity.Category;
import com.bookworm.entity.Order;
import com.bookworm.entity.OrderItem;
import com.bookworm.repository.BookRepository;
import com.bookworm.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private OrderRepository orderRepository;

    public List<Book> getAll(Long categoryId, String format, String language,
                             BigDecimal minPrice, BigDecimal maxPrice, String search) {
        return bookRepository.findWithFilters(categoryId, format, language, minPrice, maxPrice, search);
    }

    public Book getById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
    }

    public List<Book> getFeatured() {
        return bookRepository.findByIsFeaturedTrue();
    }

    public List<Book> getBestsellers() {
        return bookRepository.findByIsBestsellerTrue();
    }

    public List<Book> getNewLaunches() {
        return bookRepository.findByIsNewLaunchTrue();
    }

    public List<Book> getRelated(Long bookId) {
        Book book = getById(bookId);
        List<Book> related = bookRepository.findByCategory(book.getCategory());
        return related.stream()
                .filter(b -> !b.getId().equals(bookId))
                .limit(5)
                .collect(Collectors.toList());
    }

    public List<Book> getRecommended(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (orders.isEmpty()) {
            return bookRepository.findByIsFeaturedTrue();
        }
        List<Category> orderedCategories = orders.stream()
                .flatMap(o -> o.getOrderItems().stream())
                .map(oi -> oi.getBook().getCategory())
                .distinct()
                .limit(3)
                .collect(Collectors.toList());

        List<Long> orderedBookIds = orders.stream()
                .flatMap(o -> o.getOrderItems().stream())
                .map(oi -> oi.getBook().getId())
                .distinct()
                .collect(Collectors.toList());

        if (orderedBookIds.isEmpty()) {
            return bookRepository.findByIsFeaturedTrue();
        }

        List<Book> recommended = bookRepository.findByCategoryInAndIdNotIn(orderedCategories, orderedBookIds);
        if (recommended.isEmpty()) {
            return bookRepository.findByIsFeaturedTrue();
        }
        return recommended.stream().limit(6).collect(Collectors.toList());
    }

    public List<String> getAllAuthors() {
        return bookRepository.findAllAuthors();
    }

    public List<Book> getBooksByAuthor(String author) {
        return bookRepository.findByAuthor(author);
    }
}
