package com.smartjobportal.dto;

import com.smartjobportal.entity.ApplicationStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record SeekerApplicationResponse(
    Long applicationId,
    Long jobId,
    String jobTitle,
    String employerName,
    String location,
    String salary,
    LocalDate deadline,
    int matchScore,
    ApplicationStatus status,
    LocalDateTime appliedAt,
    List<MatchedSkillDto> matchedSkills,
    List<String> missingSkills
) {}
