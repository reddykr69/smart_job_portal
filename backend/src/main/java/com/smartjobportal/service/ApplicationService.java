package com.smartjobportal.service;

import com.smartjobportal.dto.ApplicantEvaluationResponse;
import com.smartjobportal.dto.ApplicationCreateRequest;
import com.smartjobportal.dto.ApplicationStatusUpdateRequest;
import com.smartjobportal.dto.SeekerApplicationResponse;
import com.smartjobportal.entity.Application;
import com.smartjobportal.entity.ApplicationStatus;
import com.smartjobportal.entity.Job;
import com.smartjobportal.entity.User;
import com.smartjobportal.exception.BadRequestException;
import com.smartjobportal.exception.DuplicateResourceException;
import com.smartjobportal.exception.ForbiddenException;
import com.smartjobportal.exception.ResourceNotFoundException;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.JobRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final MatchingService matchingService;

    public ApplicationService(
        ApplicationRepository applicationRepository,
        JobRepository jobRepository,
        UserRepository userRepository,
        MatchingService matchingService
    ) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.matchingService = matchingService;
    }

    @Transactional
    public SeekerApplicationResponse apply(Long seekerId, ApplicationCreateRequest request) {
        Job job = jobRepository.findById(request.jobId())
            .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot apply: the application deadline for this job has passed");
        }

        if (applicationRepository.existsByJobIdAndSeekerId(job.getId(), seekerId)) {
            throw new DuplicateResourceException("You have already applied to this job");
        }

        User seeker = userRepository.findById(seekerId)
            .orElseThrow(() -> new ResourceNotFoundException("Seeker not found"));

        Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(seekerId);
        MatchingService.MatchResult match = matchingService.computeMatch(
            job.getRequiredSkills(), seeker, verifiedSkills
        );

        Application application = new Application();
        application.setJob(job);
        application.setSeeker(seeker);
        application.setMatchScore(match.matchScore());
        application.setStatus(ApplicationStatus.PENDING);

        Application saved = applicationRepository.save(application);
        return toSeekerResponse(saved, match);
    }

    @Transactional(readOnly = true)
    public List<ApplicantEvaluationResponse> getApplicationsForJob(Long jobId, Long employerId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (!job.getEmployer().getId().equals(employerId)) {
            throw new ForbiddenException("You do not have permission to view applicants for this job");
        }

        return applicationRepository.findByJobIdWithSeeker(jobId).stream()
            .map(app -> {
                User seeker = app.getSeeker();
                Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(seeker.getId());
                MatchingService.MatchResult match = matchingService.computeMatch(
                    job.getRequiredSkills(), seeker, verifiedSkills
                );
                boolean hasResume = seeker.getResumePath() != null && !seeker.getResumePath().isBlank();
                String resumeUrl = hasResume ? "/api/profile/resume/" + seeker.getId() : null;

                return new ApplicantEvaluationResponse(
                    app.getId(),
                    job.getId(),
                    job.getTitle(),
                    seeker.getId(),
                    seeker.getFullName(),
                    seeker.getEmail(),
                    seeker.getPhone(),
                    seeker.getEducation(),
                    seeker.getExperienceYears(),
                    hasResume,
                    resumeUrl,
                    app.getMatchScore(),
                    app.getStatus(),
                    app.getAppliedAt(),
                    match.matchedSkills(),
                    match.missingSkills()
                );
            })
            .toList();
    }

    @Transactional
    public ApplicantEvaluationResponse updateStatus(
        Long applicationId,
        Long employerId,
        ApplicationStatusUpdateRequest request
    ) {
        Application app = applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        Job job = app.getJob();
        if (!job.getEmployer().getId().equals(employerId)) {
            throw new ForbiddenException("You do not have permission to update this application");
        }

        if (request.status() != ApplicationStatus.ACCEPTED && request.status() != ApplicationStatus.REJECTED) {
            throw new BadRequestException("Status must be ACCEPTED or REJECTED");
        }

        app.setStatus(request.status());
        Application saved = applicationRepository.save(app);

        User seeker = saved.getSeeker();
        Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(seeker.getId());
        MatchingService.MatchResult match = matchingService.computeMatch(
            job.getRequiredSkills(), seeker, verifiedSkills
        );
        boolean hasResume = seeker.getResumePath() != null && !seeker.getResumePath().isBlank();
        String resumeUrl = hasResume ? "/api/profile/resume/" + seeker.getId() : null;

        return new ApplicantEvaluationResponse(
            saved.getId(),
            job.getId(),
            job.getTitle(),
            seeker.getId(),
            seeker.getFullName(),
            seeker.getEmail(),
            seeker.getPhone(),
            seeker.getEducation(),
            seeker.getExperienceYears(),
            hasResume,
            resumeUrl,
            saved.getMatchScore(),
            saved.getStatus(),
            saved.getAppliedAt(),
            match.matchedSkills(),
            match.missingSkills()
        );
    }

    @Transactional(readOnly = true)
    public List<SeekerApplicationResponse> getMyApplications(Long seekerId) {
        User seeker = userRepository.findById(seekerId)
            .orElseThrow(() -> new ResourceNotFoundException("Seeker not found"));
        Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(seekerId);

        return applicationRepository.findBySeekerIdWithJob(seekerId).stream()
            .map(app -> {
                MatchingService.MatchResult match = matchingService.computeMatch(
                    app.getJob().getRequiredSkills(), seeker, verifiedSkills
                );
                return toSeekerResponse(app, match);
            })
            .toList();
    }

    private SeekerApplicationResponse toSeekerResponse(Application app, MatchingService.MatchResult match) {
        Job job = app.getJob();
        return new SeekerApplicationResponse(
            app.getId(),
            job.getId(),
            job.getTitle(),
            job.getEmployer().getFullName(),
            job.getLocation(),
            job.getSalary(),
            job.getDeadline(),
            app.getMatchScore(),
            app.getStatus(),
            app.getAppliedAt(),
            match.matchedSkills(),
            match.missingSkills()
        );
    }
}
