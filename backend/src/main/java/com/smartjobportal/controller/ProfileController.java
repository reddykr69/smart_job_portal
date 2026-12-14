package com.smartjobportal.controller;

import com.smartjobportal.config.CustomUserDetails;
import com.smartjobportal.dto.ProfileResponse;
import com.smartjobportal.dto.ProfileUpdateRequest;
import com.smartjobportal.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(profileService.getProfile(principal.getId()));
    }

    @PutMapping
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<ProfileResponse> updateProfile(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(profileService.updateProfile(principal.getId(), request));
    }

    @PostMapping("/resume")
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<ProfileResponse> uploadResume(
        @AuthenticationPrincipal CustomUserDetails principal,
        @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(profileService.uploadResume(principal.getId(), file));
    }

    @GetMapping("/resume/{userId}")
    public ResponseEntity<Resource> viewResume(@PathVariable Long userId) {
        Resource resource = profileService.loadResume(userId);
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"resume_" + userId + ".pdf\"")
            .body(resource);
    }
}
