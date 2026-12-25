package com.bookworm.dto;

import lombok.Data;

@Data
public class CheckoutRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String country;
    private String pin;
    private String paymentMethod;
    private String couponCode;
    private Boolean useGiftPoints = false;
    private Integer giftPointsToUse = 0;
}
