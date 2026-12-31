package com.bookworm.controller;

import com.bookworm.entity.CartItem;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private JwtUtil jwtUtil;

    private Long getUserId(String authHeader) {
        return jwtUtil.extractUserId(authHeader.substring(7));
    }

    @GetMapping
    public ResponseEntity<List<CartItem>> getCart(@RequestHeader("Authorization") String auth) {
        return ResponseEntity.ok(cartService.getCart(getUserId(auth)));
    }

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestHeader("Authorization") String auth,
                                       @RequestBody Map<String, Object> body) {
        Long bookId = Long.valueOf(body.get("bookId").toString());
        int quantity = body.containsKey("quantity") ? Integer.parseInt(body.get("quantity").toString()) : 1;
        try {
            CartItem item = cartService.addToCart(getUserId(auth), bookId, quantity);
            return ResponseEntity.ok(item);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/update/{itemId}")
    public ResponseEntity<?> updateCart(@RequestHeader("Authorization") String auth,
                                        @PathVariable Long itemId,
                                        @RequestBody Map<String, Integer> body) {
        try {
            CartItem item = cartService.updateQuantity(getUserId(auth), itemId, body.get("quantity"));
            return ResponseEntity.ok(item != null ? item : Map.of("message", "Item removed"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/remove/{itemId}")
    public ResponseEntity<?> removeItem(@RequestHeader("Authorization") String auth,
                                        @PathVariable Long itemId) {
        cartService.removeItem(getUserId(auth), itemId);
        return ResponseEntity.ok(Map.of("message", "Removed"));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(@RequestHeader("Authorization") String auth) {
        cartService.clearCart(getUserId(auth));
        return ResponseEntity.ok(Map.of("message", "Cart cleared"));
    }
}
