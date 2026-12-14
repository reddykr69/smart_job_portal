package com.smartjobportal.controller;

import com.smartjobportal.config.CustomUserDetails;
import com.smartjobportal.dto.JobCreateRequest;
import com.smartjobportal.dto.JobResponse;
import com.smartjobportal.dto.MatchPreviewResponse;
import com.smartjobportal.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<JobResponse> createJob(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody JobCreateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(jobService.createJob(principal.getId(), request));
    }

    @GetMapping("/my-jobs")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<List<JobResponse>> getMyJobs(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(jobService.getMyJobs(principal.getId()));
    }

    @GetMapping
    public ResponseEntity<List<JobResponse>> searchJobs(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String location
    ) {
        return ResponseEntity.ok(jobService.searchJobs(keyword, location));
    }

    @GetMapping("/{id}/match-preview")
    @PreAuthorize("hasRole('SEEKER')")
    public ResponseEntity<MatchPreviewResponse> getMatchPreview(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(jobService.getMatchPreview(id, principal.getId()));
    }
}
