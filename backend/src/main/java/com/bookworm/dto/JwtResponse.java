package com.bookworm.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private Long userId;
    private String username;
    private String email;
    private Integer giftPoints;
    private String role;
}
