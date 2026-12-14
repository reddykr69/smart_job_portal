package com.smartjobportal.controller;

import com.smartjobportal.config.CustomUserDetails;
import com.smartjobportal.dto.ApplicantEvaluationResponse;
import com.smartjobportal.dto.ApplicationCreateRequest;
import com.smartjobportal.dto.ApplicationStatusUpdateRequest;
import com.smartjobportal.dto.SeekerApplicationResponse;
import com.smartjobportal.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<SeekerApplicationResponse> apply(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody ApplicationCreateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(applicationService.apply(principal.getId(), request));
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<List<ApplicantEvaluationResponse>> getApplicantsForJob(
        @PathVariable Long jobId,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(applicationService.getApplicationsForJob(jobId, principal.getId()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<ApplicantEvaluationResponse> updateStatusPatch(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody ApplicationStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(applicationService.updateStatus(id, principal.getId(), request));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<ApplicantEvaluationResponse> updateStatusPut(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody ApplicationStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(applicationService.updateStatus(id, principal.getId(), request));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<List<SeekerApplicationResponse>> getMyApplications(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal.getId()));
    }
}
