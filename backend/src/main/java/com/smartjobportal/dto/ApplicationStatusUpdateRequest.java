package com.smartjobportal.dto;

import com.smartjobportal.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record ApplicationStatusUpdateRequest(
    @NotNull(message = "Status is required")
    ApplicationStatus status
) {}
