package com.smartjobportal.service;

import com.smartjobportal.dto.ProfileResponse;
import com.smartjobportal.dto.ProfileUpdateRequest;
import com.smartjobportal.dto.SkillStatusDto;
import com.smartjobportal.entity.Application;
import com.smartjobportal.entity.ApplicationStatus;
import com.smartjobportal.entity.SkillVerification;
import com.smartjobportal.entity.User;
import com.smartjobportal.exception.BadRequestException;
import com.smartjobportal.exception.ResourceNotFoundException;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.SkillVerificationRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ProfileService {

    private static final long MAX_PDF_SIZE = 5L * 1024 * 1024;

    private final UserRepository userRepository;
    private final SkillVerificationRepository skillVerificationRepository;
    private final ApplicationRepository applicationRepository;
    private final MatchingService matchingService;
    private final Path uploadDir;

    public ProfileService(
        UserRepository userRepository,
        SkillVerificationRepository skillVerificationRepository,
        ApplicationRepository applicationRepository,
        MatchingService matchingService,
        @Value("${app.upload.dir:uploads}") String uploadDir
    ) {
        this.userRepository = userRepository;
        this.skillVerificationRepository = skillVerificationRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return buildProfileResponse(user);
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.education() != null) {
            user.setEducation(request.education().trim());
        }
        if (request.experienceYears() != null) {
            user.setExperienceYears(request.experienceYears());
        }
        if (request.skills() != null) {
            user.setSkills(matchingService.normalizeSkillsString(request.skills()));
        }

        User saved = userRepository.save(user);

        // Recompute PENDING application match scores when profile skills change
        Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(userId);
        List<Application> pendingApps = applicationRepository.findBySeekerIdAndStatus(userId, ApplicationStatus.PENDING);
        for (Application app : pendingApps) {
            int updatedScore = matchingService.computeMatch(
                app.getJob().getRequiredSkills(), saved, verifiedSkills
            ).matchScore();
            app.setMatchScore(updatedScore);
        }
        if (!pendingApps.isEmpty()) {
            applicationRepository.saveAll(pendingApps);
        }

        return buildProfileResponse(saved);
    }

    @Transactional
    public ProfileResponse uploadResume(Long userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a PDF file to upload");
        }
        if (file.getSize() > MAX_PDF_SIZE) {
            throw new BadRequestException("Resume file size must not exceed 5 MB");
        }
        String contentType = file.getContentType();
        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (!"application/pdf".equalsIgnoreCase(contentType) && !originalFilename.endsWith(".pdf")) {
            throw new BadRequestException("Only PDF files are allowed for resume upload");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        try {
            Files.createDirectories(uploadDir);
            String filename = "resume_user_" + userId + "_" + System.currentTimeMillis() + ".pdf";
            Path targetPath = uploadDir.resolve(filename).normalize();
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            user.setResumePath(filename);
            User saved = userRepository.save(user);
            return buildProfileResponse(saved);
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store resume file", ex);
        }
    }

    @Transactional(readOnly = true)
    public Resource loadResume(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getResumePath() == null || user.getResumePath().isBlank()) {
            throw new ResourceNotFoundException("No resume uploaded for this user");
        }

        try {
            Path filePath = uploadDir.resolve(user.getResumePath()).normalize();
            if (!filePath.startsWith(uploadDir) || !Files.exists(filePath)) {
                throw new ResourceNotFoundException("Resume file not found");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Resume file is not readable");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Invalid resume file path");
        }
    }

    private ProfileResponse buildProfileResponse(User user) {
        Map<String, SkillVerification> verificationMap = skillVerificationRepository.findByUserId(user.getId())
            .stream()
            .collect(Collectors.toMap(
                sv -> sv.getSkill().trim().toLowerCase(),
                sv -> sv,
                (a, b) -> a
            ));

        List<SkillStatusDto> skillStatuses = matchingService.parseSkills(user.getSkills()).stream()
            .map(skill -> {
                SkillVerification sv = verificationMap.get(skill);
                if (sv != null && Boolean.TRUE.equals(sv.getPassed())) {
                    return new SkillStatusDto(skill, "VERIFIED", sv.getScore());
                }
                return new SkillStatusDto(skill, "SELF_DECLARED", sv != null ? sv.getScore() : null);
            })
            .toList();

        boolean hasResume = user.getResumePath() != null && !user.getResumePath().isBlank();
        String resumeUrl = hasResume ? "/api/profile/resume/" + user.getId() : null;

        return new ProfileResponse(
            user.getId(),
            user.getFullName(),
            user.getPhone(),
            user.getEmail(),
            user.getRole(),
            user.getEducation(),
            user.getExperienceYears(),
            user.getSkills(),
            skillStatuses,
            hasResume,
            resumeUrl
        );
    }
}
