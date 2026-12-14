package com.smartjobportal.repository;

import com.smartjobportal.entity.SkillVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SkillVerificationRepository extends JpaRepository<SkillVerification, Long> {

    List<SkillVerification> findByUserId(Long userId);

    Optional<SkillVerification> findByUserIdAndSkill(Long userId, String skill);
}
