package com.smartjobportal.dto;

import com.smartjobportal.entity.Role;
import java.util.List;

public record ProfileResponse(
    Long id,
    String fullName,
    String phone,
    String email,
    Role role,
    String education,
    Integer experienceYears,
    String skillsRaw,
    List<SkillStatusDto> skills,
    boolean hasResume,
    String resumeUrl
) {}
