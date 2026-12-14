package com.smartjobportal.repository;

import com.smartjobportal.entity.SkillQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SkillQuestionRepository extends JpaRepository<SkillQuestion, Long> {

    List<SkillQuestion> findBySkillOrderByIdAsc(String skill);

    @Query("SELECT DISTINCT q.skill FROM SkillQuestion q ORDER BY q.skill ASC")
    List<String> findDistinctSkills();
}
