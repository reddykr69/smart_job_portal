package com.smartjobportal.dto;

public record QuizQuestionDto(
    Long id,
    String skill,
    String question,
    String optionA,
    String optionB,
    String optionC,
    String optionD
) {}
