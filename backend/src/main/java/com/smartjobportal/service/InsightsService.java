package com.smartjobportal.service;

import com.smartjobportal.dto.EmployerInsightsResponse;
import com.smartjobportal.dto.EmployerInsightsResponse.JobStats;
import com.smartjobportal.dto.EmployerInsightsResponse.ScoreBucket;
import com.smartjobportal.dto.EmployerInsightsResponse.SkillGapCount;
import com.smartjobportal.dto.EmployerInsightsResponse.StatusCounts;
import com.smartjobportal.entity.Application;
import com.smartjobportal.entity.ApplicationStatus;
import com.smartjobportal.entity.Job;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.JobRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class InsightsService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final MatchingService matchingService;

    public InsightsService(
        JobRepository jobRepository,
        ApplicationRepository applicationRepository,
        MatchingService matchingService
    ) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
    }

    @Transactional(readOnly = true)
    public EmployerInsightsResponse getEmployerInsights(Long employerId) {
        List<Job> jobs = jobRepository.findByEmployerIdOrderByCreatedAtDesc(employerId);
        List<Application> applications = applicationRepository.findByEmployerIdWithJobAndSeeker(employerId);

        long totalJobs = jobs.size();
        long totalApplicants = applications.size();
        int avgMatchScore = totalApplicants == 0
            ? 0
            : (int) Math.round(applications.stream().mapToInt(Application::getMatchScore).average().orElse(0));

        long pending = applications.stream().filter(a -> a.getStatus() == ApplicationStatus.PENDING).count();
        long accepted = applications.stream().filter(a -> a.getStatus() == ApplicationStatus.ACCEPTED).count();
        long rejected = applications.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count();

        Map<Long, List<Application>> appsByJob = new HashMap<>();
        for (Application app : applications) {
            appsByJob.computeIfAbsent(app.getJob().getId(), k -> new ArrayList<>()).add(app);
        }

        List<JobStats> perJobStats = jobs.stream()
            .map(job -> {
                List<Application> jobApps = appsByJob.getOrDefault(job.getId(), List.of());
                int jobAvg = jobApps.isEmpty()
                    ? 0
                    : (int) Math.round(jobApps.stream().mapToInt(Application::getMatchScore).average().orElse(0));
                return new JobStats(job.getId(), job.getTitle(), jobApps.size(), jobAvg);
            })
            .toList();

        // Top 5 missing skills across all applicants for this employer
        Map<String, Long> missingSkillCounts = new HashMap<>();
        for (Application app : applications) {
            Set<String> seekerSkills = new HashSet<>(matchingService.parseSkills(app.getSeeker().getSkills()));
            for (String req : matchingService.parseSkills(app.getJob().getRequiredSkills())) {
                if (!seekerSkills.contains(req)) {
                    missingSkillCounts.merge(req, 1L, Long::sum);
                }
            }
        }

        List<SkillGapCount> topMissingSkills = missingSkillCounts.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry::getKey))
            .limit(5)
            .map(e -> new SkillGapCount(e.getKey(), e.getValue()))
            .toList();

        long bucket0to25 = applications.stream().filter(a -> a.getMatchScore() <= 25).count();
        long bucket26to50 = applications.stream().filter(a -> a.getMatchScore() >= 26 && a.getMatchScore() <= 50).count();
        long bucket51to75 = applications.stream().filter(a -> a.getMatchScore() >= 51 && a.getMatchScore() <= 75).count();
        long bucket76to100 = applications.stream().filter(a -> a.getMatchScore() >= 76).count();

        List<ScoreBucket> scoreDistribution = List.of(
            new ScoreBucket("0-25", bucket0to25),
            new ScoreBucket("26-50", bucket26to50),
            new ScoreBucket("51-75", bucket51to75),
            new ScoreBucket("76-100", bucket76to100)
        );

        return new EmployerInsightsResponse(
            totalJobs,
            totalApplicants,
            avgMatchScore,
            new StatusCounts(pending, accepted, rejected),
            perJobStats,
            topMissingSkills,
            scoreDistribution
        );
    }
}
