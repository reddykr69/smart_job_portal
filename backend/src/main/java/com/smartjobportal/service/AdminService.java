package com.smartjobportal.service;

import com.smartjobportal.dto.AdminDtos.*;
import com.smartjobportal.dto.JobResponse;
import com.smartjobportal.entity.Job;
import com.smartjobportal.entity.Role;
import com.smartjobportal.entity.User;
import com.smartjobportal.exception.BadRequestException;
import com.smartjobportal.exception.DuplicateResourceException;
import com.smartjobportal.exception.ResourceNotFoundException;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.JobRepository;
import com.smartjobportal.repository.SkillVerificationRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SkillVerificationRepository skillVerificationRepository;
    private final MatchingService matchingService;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
        UserRepository userRepository,
        JobRepository jobRepository,
        ApplicationRepository applicationRepository,
        SkillVerificationRepository skillVerificationRepository,
        MatchingService matchingService,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.skillVerificationRepository = skillVerificationRepository;
        this.matchingService = matchingService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse getStats() {
        List<User> users = userRepository.findAll();
        long seekers = users.stream().filter(u -> u.getRole() == Role.SEEKER).count();
        long employers = users.stream().filter(u -> u.getRole() == Role.EMPLOYER).count();
        long admins = users.stream().filter(u -> u.getRole() == Role.ADMIN).count();
        long verifiedSkills = skillVerificationRepository.findAll().stream()
            .filter(sv -> Boolean.TRUE.equals(sv.getPassed()))
            .count();

        return new AdminStatsResponse(
            users.size(),
            seekers,
            employers,
            admins,
            jobRepository.count(),
            applicationRepository.count(),
            verifiedSkills
        );
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getUsers(Role role, String search) {
        String q = search == null ? "" : search.trim().toLowerCase();
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
            .filter(u -> role == null || u.getRole() == role)
            .filter(u -> q.isEmpty() ||
                u.getFullName().toLowerCase().contains(q) ||
                u.getEmail().toLowerCase().contains(q))
            .map(this::toAdminUserResponse)
            .toList();
    }

    @Transactional
    public AdminUserResponse createUser(AdminCreateUserRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(req.role());
        user.setEducation(req.education() != null ? req.education().trim() : null);
        user.setExperienceYears(req.experienceYears() != null ? req.experienceYears() : 0);
        user.setSkills(req.skills() != null ? matchingService.normalizeSkillsString(req.skills()) : null);

        User saved = userRepository.save(user);
        return toAdminUserResponse(saved);
    }

    @Transactional
    public AdminUserResponse updateUser(Long id, AdminUpdateUserRequest req) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        user.setRole(req.role());
        user.setEducation(req.education() != null ? req.education().trim() : null);
        if (req.experienceYears() != null) {
            user.setExperienceYears(req.experienceYears());
        }
        user.setSkills(req.skills() != null ? matchingService.normalizeSkillsString(req.skills()) : null);

        if (req.newPassword() != null && !req.newPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        }

        User saved = userRepository.save(user);
        return toAdminUserResponse(saved);
    }

    @Transactional
    public void deleteUser(Long id, Long currentAdminId) {
        if (id.equals(currentAdminId)) {
            throw new BadRequestException("You cannot delete your own active admin account");
        }
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found");
        }
        userRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getAllJobs() {
        return jobRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
            .map(this::toJobResponse)
            .toList();
    }

    @Transactional
    public void deleteJob(Long jobId) {
        if (!jobRepository.existsById(jobId)) {
            throw new ResourceNotFoundException("Job not found");
        }
        jobRepository.deleteById(jobId);
    }

    private AdminUserResponse toAdminUserResponse(User user) {
        boolean hasResume = user.getResumePath() != null && !user.getResumePath().isBlank();
        String resumeUrl = hasResume ? "/api/profile/resume/" + user.getId() : null;
        long verifiedCount = matchingService.getVerifiedSkillSet(user.getId()).size();
        return new AdminUserResponse(
            user.getId(),
            user.getFullName(),
            user.getPhone(),
            user.getEmail(),
            user.getRole(),
            user.getEducation(),
            user.getExperienceYears(),
            user.getSkills(),
            hasResume,
            resumeUrl,
            verifiedCount,
            user.getCreatedAt()
        );
    }

    private JobResponse toJobResponse(Job job) {
        int count = applicationRepository.findByJobIdWithSeeker(job.getId()).size();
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
            count
        );
    }
}
