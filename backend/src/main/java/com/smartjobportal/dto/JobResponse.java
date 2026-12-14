package com.smartjobportal.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record JobResponse(
    Long id,
    Long employerId,
    String employerName,
    String title,
    String description,
    List<String> requiredSkills,
    String location,
    String salary,
    String experienceRequired,
    LocalDate deadline,
    LocalDateTime createdAt,
    int applicantCount
) {}
