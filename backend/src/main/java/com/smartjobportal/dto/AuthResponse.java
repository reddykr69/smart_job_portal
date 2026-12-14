package com.smartjobportal.dto;

public record AuthResponse(
    String token,
    UserResponse user
) {}
