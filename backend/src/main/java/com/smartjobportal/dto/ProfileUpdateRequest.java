package com.smartjobportal.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
    @Size(max = 255, message = "Education must be under 255 characters")
    String education,

    @Min(value = 0, message = "Experience years cannot be negative")
    Integer experienceYears,

    String skills
) {}
