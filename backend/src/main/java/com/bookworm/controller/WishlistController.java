package com.bookworm.controller;

import com.bookworm.entity.Wishlist;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @Autowired
    private JwtUtil jwtUtil;

    private Long getUserId(String auth) {
        return jwtUtil.extractUserId(auth.substring(7));
    }

    @GetMapping
    public ResponseEntity<List<Wishlist>> getWishlist(@RequestHeader("Authorization") String auth) {
        return ResponseEntity.ok(wishlistService.getWishlist(getUserId(auth)));
    }

    @PostMapping("/add/{bookId}")
    public ResponseEntity<?> addToWishlist(@RequestHeader("Authorization") String auth,
                                           @PathVariable Long bookId) {
        return ResponseEntity.ok(wishlistService.addToWishlist(getUserId(auth), bookId));
    }

    @DeleteMapping("/remove/{bookId}")
    public ResponseEntity<?> removeFromWishlist(@RequestHeader("Authorization") String auth,
                                                @PathVariable Long bookId) {
        wishlistService.removeFromWishlist(getUserId(auth), bookId);
        return ResponseEntity.ok(Map.of("message", "Removed from wishlist"));
    }

    @GetMapping("/check/{bookId}")
    public ResponseEntity<Map<String, Boolean>> check(@RequestHeader("Authorization") String auth,
                                                      @PathVariable Long bookId) {
        boolean inWishlist = wishlistService.isInWishlist(getUserId(auth), bookId);
        return ResponseEntity.ok(Map.of("inWishlist", inWishlist));
    }
}
