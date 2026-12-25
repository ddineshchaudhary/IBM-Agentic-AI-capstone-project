package com.bookworm.service;

import com.bookworm.dto.ReviewRequest;
import com.bookworm.entity.Book;
import com.bookworm.entity.Review;
import com.bookworm.entity.User;
import com.bookworm.repository.BookRepository;
import com.bookworm.repository.ReviewRepository;
import com.bookworm.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Review> getBookReviews(Long bookId) {
        return reviewRepository.findByBookId(bookId);
    }

    public Review addReview(Long userId, ReviewRequest req) {
        Book book = bookRepository.findById(req.getBookId())
                .orElseThrow(() -> new RuntimeException("Book not found"));
        User user = userRepository.findById(userId).orElseThrow();

        Review review = new Review();
        review.setBook(book);
        review.setUser(user);
        review.setRating(req.getRating());
        review.setComment(req.getComment());
        return reviewRepository.save(review);
    }
}
