package com.smartjobportal.service;

import com.smartjobportal.dto.QuizQuestionDto;
import com.smartjobportal.dto.QuizResultResponse;
import com.smartjobportal.dto.QuizSubmitRequest;
import com.smartjobportal.entity.*;
import com.smartjobportal.exception.BadRequestException;
import com.smartjobportal.exception.ResourceNotFoundException;
import com.smartjobportal.repository.ApplicationRepository;
import com.smartjobportal.repository.SkillQuestionRepository;
import com.smartjobportal.repository.SkillVerificationRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class SkillService {

    private static final int PASS_PERCENTAGE = 60;

    private final SkillQuestionRepository skillQuestionRepository;
    private final SkillVerificationRepository skillVerificationRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final MatchingService matchingService;

    public SkillService(
        SkillQuestionRepository skillQuestionRepository,
        SkillVerificationRepository skillVerificationRepository,
        UserRepository userRepository,
        ApplicationRepository applicationRepository,
        MatchingService matchingService
    ) {
        this.skillQuestionRepository = skillQuestionRepository;
        this.skillVerificationRepository = skillVerificationRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.matchingService = matchingService;
    }

    public List<String> getAvailableSkills() {
        return skillQuestionRepository.findDistinctSkills();
    }

    public List<QuizQuestionDto> getQuiz(String skill) {
        String normalizedSkill = skill.trim().toLowerCase();
        List<SkillQuestion> questions = skillQuestionRepository.findBySkillOrderByIdAsc(normalizedSkill);
        if (questions.isEmpty()) {
            throw new ResourceNotFoundException("No quiz available for skill: " + skill);
        }
        return questions.stream()
            .map(q -> new QuizQuestionDto(
                q.getId(),
                q.getSkill(),
                q.getQuestion(),
                q.getOptionA(),
                q.getOptionB(),
                q.getOptionC(),
                q.getOptionD()
            ))
            .toList();
    }

    @Transactional
    public QuizResultResponse submitQuiz(Long userId, String skill, QuizSubmitRequest request) {
        String normalizedSkill = skill.trim().toLowerCase();
        List<SkillQuestion> questions = skillQuestionRepository.findBySkillOrderByIdAsc(normalizedSkill);
        if (questions.isEmpty()) {
            throw new ResourceNotFoundException("No quiz available for skill: " + skill);
        }

        Map<Long, String> answers = request.answers();
        if (answers == null || answers.isEmpty()) {
            throw new BadRequestException("Quiz answers cannot be empty");
        }

        int total = questions.size();
        int correct = 0;
        for (SkillQuestion q : questions) {
            String submitted = answers.get(q.getId());
            if (submitted != null && submitted.trim().equalsIgnoreCase(q.getCorrectOption())) {
                correct++;
            }
        }

        int score = (int) Math.round(correct * 100.0 / total);
        boolean passed = score >= PASS_PERCENTAGE;

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SkillVerification verification = skillVerificationRepository
            .findByUserIdAndSkill(userId, normalizedSkill)
            .orElseGet(() -> {
                SkillVerification sv = new SkillVerification();
                sv.setUser(user);
                sv.setSkill(normalizedSkill);
                sv.setPassed(false);
                sv.setScore(0);
                return sv;
            });

        // Once a skill is passed, it remains verified even on retakes
        boolean alreadyPassed = Boolean.TRUE.equals(verification.getPassed());
        verification.setPassed(alreadyPassed || passed);
        verification.setScore(alreadyPassed ? Math.max(verification.getScore(), score) : score);
        skillVerificationRepository.save(verification);

        if (passed) {
            List<String> currentSkills = new ArrayList<>(matchingService.parseSkills(user.getSkills()));
            if (!currentSkills.contains(normalizedSkill)) {
                currentSkills.add(normalizedSkill);
                user.setSkills(String.join(", ", currentSkills));
                userRepository.save(user);
            }

            // Recompute match scores for all PENDING applications of this seeker
            Set<String> verifiedSkills = matchingService.getVerifiedSkillSet(userId);
            List<Application> pendingApps = applicationRepository.findBySeekerIdAndStatus(
                userId, ApplicationStatus.PENDING
            );
            for (Application app : pendingApps) {
                int newScore = matchingService.computeMatch(
                    app.getJob().getRequiredSkills(), user, verifiedSkills
                ).matchScore();
                app.setMatchScore(newScore);
            }
            if (!pendingApps.isEmpty()) {
                applicationRepository.saveAll(pendingApps);
            }
        }

        return new QuizResultResponse(normalizedSkill, score, passed, correct, total);
    }
}
