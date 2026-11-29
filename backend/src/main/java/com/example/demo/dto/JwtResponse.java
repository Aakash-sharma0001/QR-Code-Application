package com.example.demo.dto;

public class JwtResponse {

    private String message;
    private String token;
    private Long userId;

    public JwtResponse(String message, String token, Long userId) {
        this.message = message;
        this.token = token;
        this.userId = userId;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public Long getUserId() {
        return userId;
    }
}