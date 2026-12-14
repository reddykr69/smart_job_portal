package com.smartjobportal.dto;

import com.smartjobportal.entity.ApplicationStatus;
import java.time.LocalDateTime;
import java.util.List;

public record ApplicantEvaluationResponse(
    Long applicationId,
    Long jobId,
    String jobTitle,
    Long seekerId,
    String fullName,
    String email,
    String phone,
    String education,
    Integer experienceYears,
    boolean hasResume,
    String resumeUrl,
    int matchScore,
    ApplicationStatus status,
    LocalDateTime appliedAt,
    List<MatchedSkillDto> matchedSkills,
    List<String> missingSkills
) {}
