package com.smartjobportal.dto;

import java.util.List;

public record MatchPreviewResponse(
    Long jobId,
    int matchScore,
    List<MatchedSkillDto> matchedSkills,
    List<String> missingSkills
) {}
