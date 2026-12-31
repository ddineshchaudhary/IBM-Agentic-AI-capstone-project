package com.bookworm.controller;

import com.bookworm.security.JwtUtil;
import com.bookworm.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.function.Supplier;

/** All endpoints here require the ADMIN role (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired private AdminService admin;
    @Autowired private JwtUtil jwtUtil;

    /** Runs the action and turns any RuntimeException into a clean 400 { error }. */
    private ResponseEntity<?> run(Supplier<Object> action) {
        try {
            return ResponseEntity.ok(action.get());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage() == null ? "Request failed" : e.getMessage()));
        }
    }

    // Dashboard
    @GetMapping("/stats")
    public ResponseEntity<?> stats() { return run(admin::stats); }

    // Books
    @GetMapping("/books")
    public ResponseEntity<?> books() { return run(admin::allBooks); }

    @PostMapping("/books")
    public ResponseEntity<?> createBook(@RequestBody Map<String, Object> body) { return run(() -> admin.createBook(body)); }

    @PutMapping("/books/{id}")
    public ResponseEntity<?> updateBook(@PathVariable Long id, @RequestBody Map<String, Object> body) { return run(() -> admin.updateBook(id, body)); }

    @PatchMapping("/books/{id}/stock")
    public ResponseEntity<?> setStock(@PathVariable Long id, @RequestBody Map<String, Object> body) { return run(() -> admin.setStock(id, body.get("stock"))); }

    @DeleteMapping("/books/{id}")
    public ResponseEntity<?> deleteBook(@PathVariable Long id) { return run(() -> admin.deleteBook(id)); }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<?> categories() { return run(admin::categoriesWithCounts); }

    @PostMapping("/categories")
    public ResponseEntity<?> createCategory(@RequestBody Map<String, String> body) { return run(() -> admin.createCategory(body.get("name"))); }

    @PutMapping("/categories/{id}")
    public ResponseEntity<?> renameCategory(@PathVariable Long id, @RequestBody Map<String, String> body) { return run(() -> admin.renameCategory(id, body.get("name"))); }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        return run(() -> { admin.deleteCategory(id); return Map.of("message", "Category deleted"); });
    }

    // Orders
    @GetMapping("/orders")
    public ResponseEntity<?> orders() { return run(admin::allOrders); }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> orderStatus(@PathVariable Long id, @RequestBody Map<String, String> body) { return run(() -> admin.updateOrderStatus(id, body.get("status"))); }

    // Users
    @GetMapping("/users")
    public ResponseEntity<?> users() { return run(admin::allUsers); }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> userRole(@RequestHeader("Authorization") String auth, @PathVariable Long id, @RequestBody Map<String, String> body) {
        Long me = jwtUtil.extractUserId(auth.substring(7));
        return run(() -> admin.setUserRole(id, body.get("role"), me));
    }

    // Reviews
    @GetMapping("/reviews")
    public ResponseEntity<?> reviews() { return run(admin::allReviews); }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id) {
        return run(() -> { admin.deleteReview(id); return Map.of("message", "Review deleted"); });
    }
}
