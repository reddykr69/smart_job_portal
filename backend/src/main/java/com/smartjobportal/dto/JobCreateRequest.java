package com.smartjobportal.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record JobCreateRequest(
    @NotBlank(message = "Job title is required")
    String title,

    @NotBlank(message = "Job description is required")
    String description,

    @NotBlank(message = "Required skills are required")
    String requiredSkills,

    @NotBlank(message = "Location is required")
    String location,

    @NotBlank(message = "Salary is required")
    String salary,

    @NotBlank(message = "Experience required is required")
    String experienceRequired,

    @NotNull(message = "Deadline is required")
    @FutureOrPresent(message = "Deadline must be today or a future date")
    LocalDate deadline
) {}
