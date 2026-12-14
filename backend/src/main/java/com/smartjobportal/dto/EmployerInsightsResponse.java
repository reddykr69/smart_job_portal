package com.smartjobportal.dto;

import java.util.List;

public record EmployerInsightsResponse(
    long totalJobs,
    long totalApplicants,
    int averageMatchScore,
    StatusCounts statusCounts,
    List<JobStats> perJobStats,
    List<SkillGapCount> topMissingSkills,
    List<ScoreBucket> scoreDistribution
) {
    public record StatusCounts(long pending, long accepted, long rejected) {}
    public record JobStats(Long jobId, String title, long applicantCount, int avgMatchScore) {}
    public record SkillGapCount(String skill, long count) {}
    public record ScoreBucket(String range, long count) {}
}
