package com.smartjobportal.service;

import com.smartjobportal.dto.JobCreateRequest;
import com.smartjobportal.dto.JobResponse;
import com.smartjobportal.dto.MatchPreviewResponse;
import com.smartjobportal.entity.Job;
import com.smartjobportal.entity.User;
import com.smartjobportal.exception.ResourceNotFoundException;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.JobRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final MatchingService matchingService;

    public JobService(
        JobRepository jobRepository,
        UserRepository userRepository,
        ApplicationRepository applicationRepository,
        MatchingService matchingService
    ) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
    }

    @Transactional
    public JobResponse createJob(Long employerId, JobCreateRequest request) {
        User employer = userRepository.findById(employerId)
            .orElseThrow(() -> new ResourceNotFoundException("Employer not found"));

        Job job = new Job();
        job.setEmployer(employer);
        job.setTitle(request.title().trim());
        job.setDescription(request.description().trim());
        job.setRequiredSkills(matchingService.normalizeSkillsString(request.requiredSkills()));
        job.setLocation(request.location().trim());
        job.setSalary(request.salary().trim());
        job.setExperienceRequired(request.experienceRequired().trim());
        job.setDeadline(request.deadline());

        Job saved = jobRepository.save(job);
        return toJobResponse(saved, 0);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getMyJobs(Long employerId) {
        return jobRepository.findByEmployerIdOrderByCreatedAtDesc(employerId).stream()
            .map(job -> toJobResponse(job, applicationRepository.findByJobIdWithSeeker(job.getId()).size()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> searchJobs(String keyword, String location) {
        return jobRepository.searchJobs(keyword, location).stream()
            .map(job -> toJobResponse(job, 0))
            .toList();
    }

    @Transactional(readOnly = true)
    public MatchPreviewResponse getMatchPreview(Long jobId, Long seekerId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        User seeker = userRepository.findById(seekerId)
            .orElseThrow(() -> new ResourceNotFoundException("Seeker not found"));

        Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(seekerId);
        MatchingService.MatchResult result = matchingService.computeMatch(
            job.getRequiredSkills(), seeker, verifiedSkills
        );

        return new MatchPreviewResponse(
            job.getId(),
            result.matchScore(),
            result.matchedSkills(),
            result.missingSkills()
        );
    }

    private JobResponse toJobResponse(Job job, int applicantCount) {
        return new JobResponse(
            job.getId(),
            job.getEmployer().getId(),
            job.getEmployer().getFullName(),
            job.getTitle(),
            job.getDescription(),
            matchingService.parseSkills(job.getRequiredSkills()),
            job.getLocation(),
            job.getSalary(),
            job.getExperienceRequired(),
            job.getDeadline(),
            job.getCreatedAt(),
            applicantCount
        );
    }
}
