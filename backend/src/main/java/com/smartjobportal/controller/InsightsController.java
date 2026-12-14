package com.smartjobportal.controller;

import com.smartjobportal.config.CustomUserDetails;
import com.smartjobportal.dto.EmployerInsightsResponse;
import com.smartjobportal.service.InsightsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/insights")
@PreAuthorize("hasRole('EMPLOYER')")
public class InsightsController {

    private final InsightsService insightsService;

    public InsightsController(InsightsService insightsService) {
        this.insightsService = insightsService;
    }

    @GetMapping("/employer")
    public ResponseEntity<EmployerInsightsResponse> getEmployerInsights(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(insightsService.getEmployerInsights(principal.getId()));
    }
}
