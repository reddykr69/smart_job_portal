package com.smartjobportal.dto;

import jakarta.validation.constraints.NotNull;

public record ApplicationCreateRequest(
    @NotNull(message = "Job ID is required")
    Long jobId
) {}
