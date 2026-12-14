package com.smartjobportal.dto;

public record QuizResultResponse(
    String skill,
    int score,
    boolean passed,
    int correct,
    int total
) {}
