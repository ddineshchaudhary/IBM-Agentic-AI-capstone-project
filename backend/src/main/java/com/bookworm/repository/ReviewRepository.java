package com.bookworm.repository;

import com.bookworm.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByBookId(Long bookId);
    boolean existsByUserIdAndBookId(Long userId, Long bookId);
    void deleteByBookId(Long bookId);
}
