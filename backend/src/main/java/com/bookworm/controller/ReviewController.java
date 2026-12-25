package com.bookworm.controller;

import com.bookworm.dto.ReviewRequest;
import com.bookworm.entity.Review;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<Review>> getBookReviews(@PathVariable Long bookId) {
        return ResponseEntity.ok(reviewService.getBookReviews(bookId));
    }

    @PostMapping
    public ResponseEntity<?> addReview(@RequestHeader("Authorization") String auth,
                                       @RequestBody ReviewRequest request) {
        try {
            Long userId = jwtUtil.extractUserId(auth.substring(7));
            Review review = reviewService.addReview(userId, request);
            return ResponseEntity.ok(review);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
