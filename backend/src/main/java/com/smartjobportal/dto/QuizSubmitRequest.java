package com.smartjobportal.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

public record QuizSubmitRequest(
    @NotNull(message = "Answers are required")
    Map<Long, String> answers
) {}
