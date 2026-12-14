package com.smartjobportal.controller;

import com.smartjobportal.config.CustomUserDetails;
import com.smartjobportal.dto.QuizQuestionDto;
import com.smartjobportal.dto.QuizResultResponse;
import com.smartjobportal.dto.QuizSubmitRequest;
import com.smartjobportal.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
@PreAuthorize("hasRole('SEEKER')")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping("/available")
    public ResponseEntity<List<String>> getAvailableSkills() {
        return ResponseEntity.ok(skillService.getAvailableSkills());
    }

    @GetMapping("/quiz/{skill}")
    public ResponseEntity<List<QuizQuestionDto>> getQuiz(@PathVariable String skill) {
        return ResponseEntity.ok(skillService.getQuiz(skill));
    }

    @PostMapping("/quiz/{skill}/submit")
    public ResponseEntity<QuizResultResponse> submitQuiz(
        @AuthenticationPrincipal CustomUserDetails principal,
        @PathVariable String skill,
        @Valid @RequestBody QuizSubmitRequest request
    ) {
        return ResponseEntity.ok(skillService.submitQuiz(principal.getId(), skill, request));
    }
}
