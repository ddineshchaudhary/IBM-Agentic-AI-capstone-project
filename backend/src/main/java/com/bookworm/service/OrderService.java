package com.bookworm.service;

import com.bookworm.dto.CheckoutRequest;
import com.bookworm.entity.*;
import com.bookworm.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order getOrderById(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        return order;
    }

    @Transactional
    public Order checkout(Long userId, CheckoutRequest req) {
        List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Make sure every book is still available in the requested quantity
        for (CartItem ci : cartItems) {
            Book b = ci.getBook();
            int inStock = b.getStock() == null ? 0 : b.getStock();
            if (Boolean.FALSE.equals(b.getActive()) || ci.getQuantity() > inStock) {
                throw new RuntimeException("\"" + b.getTitle() + "\" is not available in the requested quantity (in stock: "
                        + (Boolean.FALSE.equals(b.getActive()) ? 0 : inStock) + ")");
            }
        }

        User user = userRepository.findById(userId).orElseThrow();

        BigDecimal subtotal = cartItems.stream()
                .map(ci -> ci.getBook().getPrice().multiply(BigDecimal.valueOf(ci.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal tax = subtotal.multiply(new BigDecimal("0.12")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = BigDecimal.ZERO;

        // Apply coupon (simple: SAVE10 = 10% off)
        if ("SAVE10".equalsIgnoreCase(req.getCouponCode())) {
            discount = subtotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        }

        // Apply gift points (1 point = ₹1, max 50% of subtotal)
        int giftPointsUsed = 0;
        if (req.getUseGiftPoints() != null && req.getUseGiftPoints() && req.getGiftPointsToUse() != null) {
            int availablePoints = user.getGiftPoints();
            int requestedPoints = req.getGiftPointsToUse();
            int maxAllowed = subtotal.divide(BigDecimal.valueOf(2), 0, RoundingMode.DOWN).intValue();
            giftPointsUsed = Math.min(requestedPoints, Math.min(availablePoints, maxAllowed));
            discount = discount.add(BigDecimal.valueOf(giftPointsUsed));
        }

        BigDecimal total = subtotal.add(tax).subtract(discount);
        if (total.compareTo(BigDecimal.ZERO) < 0) total = BigDecimal.ZERO;

        Order order = new Order();
        order.setUser(user);
        order.setStatus("CONFIRMED");
        order.setSubtotalAmount(subtotal);
        order.setTax(tax);
        order.setDeliveryCharges(BigDecimal.ZERO);
        order.setDiscountAmount(discount);
        order.setTotalAmount(total);
        order.setCouponCode(req.getCouponCode());
        order.setGiftPointsUsed(giftPointsUsed);
        order.setPaymentMethod(req.getPaymentMethod());
        order.setCreatedAt(LocalDateTime.now());
        order.setEstimatedDelivery(LocalDate.now().plusDays(4));

        order.setShipFirstName(req.getFirstName());
        order.setShipLastName(req.getLastName());
        order.setShipEmail(req.getEmail());
        order.setShipPhone(req.getPhone());
        order.setShipAddress(req.getAddress());
        order.setShipCity(req.getCity());
        order.setShipState(req.getState());
        order.setShipCountry(req.getCountry());
        order.setShipPin(req.getPin());

        order = orderRepository.save(order);

        for (CartItem ci : cartItems) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setBook(ci.getBook());
            oi.setQuantity(ci.getQuantity());
            oi.setPrice(ci.getBook().getPrice());
            orderItemRepository.save(oi);
            order.getOrderItems().add(oi);

            // Reduce stock and count the sale
            Book sold = ci.getBook();
            sold.setStock(sold.getStock() - ci.getQuantity());
            sold.setSells((sold.getSells() == null ? 0 : sold.getSells()) + ci.getQuantity());
            bookRepository.save(sold);
        }

        // Deduct gift points used, earn 10 points per ₹100 spent
        int pointsEarned = total.divide(BigDecimal.TEN, 0, RoundingMode.DOWN).intValue();
        user.setGiftPoints(user.getGiftPoints() - giftPointsUsed + pointsEarned);
        userRepository.save(user);

        cartItemRepository.deleteByUserId(userId);

        return order;
    }

    @Transactional
    public Order cancelOrder(Long orderId, Long userId) {
        Order order = getOrderById(orderId, userId);
        if (!"CONFIRMED".equals(order.getStatus()) && !"PENDING".equals(order.getStatus())) {
            throw new RuntimeException("Order cannot be cancelled");
        }
        // Allow cancellation within 24 hours
        if (order.getCreatedAt().isBefore(LocalDateTime.now().minusHours(24))) {
            throw new RuntimeException("Cancellation window has expired (24 hours)");
        }
        return cancelAndRestore(order);
    }

    /** Marks an order cancelled, puts the books back in stock and refunds gift points. */
    @Transactional
    public Order cancelAndRestore(Order order) {
        if ("CANCELLED".equals(order.getStatus())) return order;
        order.setStatus("CANCELLED");

        for (OrderItem oi : order.getOrderItems()) {
            Book b = oi.getBook();
            b.setStock((b.getStock() == null ? 0 : b.getStock()) + oi.getQuantity());
            b.setSells(Math.max(0, (b.getSells() == null ? 0 : b.getSells()) - oi.getQuantity()));
            bookRepository.save(b);
        }

        // Refund gift points used
        if (order.getGiftPointsUsed() != null && order.getGiftPointsUsed() > 0) {
            User user = order.getUser();
            user.setGiftPoints(user.getGiftPoints() + order.getGiftPointsUsed());
            userRepository.save(user);
        }

        return orderRepository.save(order);
    }

    @Transactional
    public void buyAgain(Long orderId, Long userId) {
        Order order = getOrderById(orderId, userId);
        for (OrderItem oi : order.getOrderItems()) {
            cartItemRepository.findByUserIdAndBookId(userId, oi.getBook().getId())
                    .ifPresentOrElse(
                            existing -> {
                                existing.setQuantity(existing.getQuantity() + oi.getQuantity());
                                cartItemRepository.save(existing);
                            },
                            () -> {
                                CartItem ci = new CartItem();
                                ci.setUser(order.getUser());
                                ci.setBook(oi.getBook());
                                ci.setQuantity(oi.getQuantity());
                                cartItemRepository.save(ci);
                            }
                    );
        }
    }
}
