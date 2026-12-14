package com.smartjobportal.dto;

import com.smartjobportal.entity.Role;

public record UserResponse(
    Long id,
    String fullName,
    String phone,
    String email,
    Role role
) {}
