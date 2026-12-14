package com.smartjobportal.service;

import com.smartjobportal.dto.MatchedSkillDto;
import com.smartjobportal.entity.SkillVerification;
import com.smartjobportal.entity.User;
import com.smartjobportal.repository.SkillVerificationRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private final SkillVerificationRepository skillVerificationRepository;

    public MatchingService(SkillVerificationRepository skillVerificationRepository) {
        this.skillVerificationRepository = skillVerificationRepository;
    }

    public record MatchResult(
        int matchScore,
        List<MatchedSkillDto> matchedSkills,
        List<String> missingSkills
    ) {}

    public List<String> parseSkills(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
            .map(s -> s.trim().toLowerCase())
            .filter(s -> !s.isEmpty())
            .distinct()
            .toList();
    }

    public String normalizeSkillsString(String raw) {
        return String.join(", ", parseSkills(raw));
    }

    public Set<String> getVerifiedSkillSet(Long userId) {
        return skillVerificationRepository.findByUserId(userId).stream()
            .filter(sv -> Boolean.TRUE.equals(sv.getPassed()))
            .map(sv -> sv.getSkill().trim().toLowerCase())
            .collect(Collectors.toSet());
    }

    public MatchResult computeMatch(String requiredSkillsRaw, User seeker, Set<String> verifiedSkills) {
        List<String> required = parseSkills(requiredSkillsRaw);
        if (required.isEmpty()) {
            return new MatchResult(0, List.of(), List.of());
        }

        Set<String> seekerSkills = new HashSet<>(parseSkills(seeker.getSkills()));
        List<MatchedSkillDto> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        double weightSum = 0.0;

        for (String req : required) {
            if (seekerSkills.contains(req)) {
                boolean isVerified = verifiedSkills.contains(req);
                matched.add(new MatchedSkillDto(req, isVerified));
                weightSum += isVerified ? 1.0 : 0.5;
            } else {
                missing.add(req);
            }
        }

        int score = matched.isEmpty()
            ? 0
            : (int) Math.round(weightSum * 100.0 / required.size());

        return new MatchResult(score, matched, missing);
    }
}
