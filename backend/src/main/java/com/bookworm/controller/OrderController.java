package com.bookworm.controller;

import com.bookworm.dto.CheckoutRequest;
import com.bookworm.entity.Order;
import com.bookworm.entity.OrderItem;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private JwtUtil jwtUtil;

    private Long getUserId(String auth) {
        return jwtUtil.extractUserId(auth.substring(7));
    }

    private Map<String, Object> toMap(Order order) {
        List<Map<String, Object>> items = order.getOrderItems().stream().map(oi -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", oi.getId());
            item.put("quantity", oi.getQuantity());
            item.put("price", oi.getPrice());
            Map<String, Object> book = new HashMap<>();
            book.put("id", oi.getBook().getId());
            book.put("title", oi.getBook().getTitle());
            book.put("author", oi.getBook().getAuthor());
            book.put("format", oi.getBook().getFormat());
            book.put("coverImage", oi.getBook().getCoverImage());
            item.put("book", book);
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> m = new HashMap<>();
        m.put("id", order.getId());
        m.put("status", order.getStatus());
        m.put("totalAmount", order.getTotalAmount());
        m.put("subtotalAmount", order.getSubtotalAmount());
        m.put("tax", order.getTax());
        m.put("discountAmount", order.getDiscountAmount());
        m.put("deliveryCharges", order.getDeliveryCharges());
        m.put("couponCode", order.getCouponCode());
        m.put("giftPointsUsed", order.getGiftPointsUsed());
        m.put("paymentMethod", order.getPaymentMethod());
        m.put("estimatedDelivery", order.getEstimatedDelivery());
        m.put("createdAt", order.getCreatedAt());
        m.put("shipFirstName", order.getShipFirstName());
        m.put("shipLastName", order.getShipLastName());
        m.put("shipAddress", order.getShipAddress());
        m.put("shipCity", order.getShipCity());
        m.put("shipState", order.getShipState());
        m.put("shipCountry", order.getShipCountry());
        m.put("shipPin", order.getShipPin());
        m.put("shipEmail", order.getShipEmail());
        m.put("shipPhone", order.getShipPhone());
        m.put("orderItems", items);
        return m;
    }

    @GetMapping
    public ResponseEntity<?> getOrders(@RequestHeader("Authorization") String auth) {
        List<Map<String, Object>> orders = orderService.getUserOrders(getUserId(auth))
                .stream().map(this::toMap).collect(Collectors.toList());
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(@RequestHeader("Authorization") String auth,
                                      @PathVariable Long id) {
        try {
            return ResponseEntity.ok(toMap(orderService.getOrderById(id, getUserId(auth))));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestHeader("Authorization") String auth,
                                      @RequestBody CheckoutRequest request) {
        try {
            Order order = orderService.checkout(getUserId(auth), request);
            // Return a plain map to avoid Hibernate proxy serialization issues
            List<Map<String, Object>> items = order.getOrderItems().stream().map(oi -> {
                Map<String, Object> item = new HashMap<>();
                item.put("id", oi.getId());
                item.put("quantity", oi.getQuantity());
                item.put("price", oi.getPrice());
                Map<String, Object> book = new HashMap<>();
                book.put("id", oi.getBook().getId());
                book.put("title", oi.getBook().getTitle());
                book.put("author", oi.getBook().getAuthor());
                book.put("format", oi.getBook().getFormat());
                item.put("book", book);
                return item;
            }).collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("id", order.getId());
            response.put("status", order.getStatus());
            response.put("totalAmount", order.getTotalAmount());
            response.put("paymentMethod", order.getPaymentMethod());
            response.put("estimatedDelivery", order.getEstimatedDelivery());
            response.put("orderItems", items);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@RequestHeader("Authorization") String auth,
                                         @PathVariable Long id) {
        try {
            Order order = orderService.cancelOrder(id, getUserId(auth));
            return ResponseEntity.ok(toMap(order));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/buy-again")
    public ResponseEntity<?> buyAgain(@RequestHeader("Authorization") String auth,
                                      @PathVariable Long id) {
        try {
            orderService.buyAgain(id, getUserId(auth));
            return ResponseEntity.ok(Map.of("message", "Items added to cart"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
