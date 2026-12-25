package com.bookworm.entity;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
public class Order {

    public Order() {}
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String status = "CONFIRMED";

    @Column(name = "total_amount", nullable = false)
    private BigDecimal totalAmount;

    @Column(name = "subtotal_amount")
    private BigDecimal subtotalAmount;

    private BigDecimal tax = BigDecimal.ZERO;

    @Column(name = "delivery_charges")
    private BigDecimal deliveryCharges = BigDecimal.ZERO;

    @Column(name = "discount_amount")
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "coupon_code")
    private String couponCode;

    @Column(name = "gift_points_used")
    private Integer giftPointsUsed = 0;

    @Column(name = "payment_method")
    private String paymentMethod;

    // Shipping address fields (denormalized)
    @Column(name = "ship_first_name")
    private String shipFirstName;
    @Column(name = "ship_last_name")
    private String shipLastName;
    @Column(name = "ship_email")
    private String shipEmail;
    @Column(name = "ship_phone")
    private String shipPhone;
    @Column(name = "ship_address")
    private String shipAddress;
    @Column(name = "ship_city")
    private String shipCity;
    @Column(name = "ship_state")
    private String shipState;
    @Column(name = "ship_country")
    private String shipCountry;
    @Column(name = "ship_pin")
    private String shipPin;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "estimated_delivery")
    private LocalDate estimatedDelivery;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @JsonManagedReference
    private List<OrderItem> orderItems = new ArrayList<>();
}
