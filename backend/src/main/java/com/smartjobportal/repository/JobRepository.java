package com.smartjobportal.repository;

import com.smartjobportal.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByEmployerIdOrderByCreatedAtDesc(Long employerId);

    @Query("""
        SELECT j FROM Job j
        WHERE (:keyword IS NULL OR :keyword = '' OR
               LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(j.requiredSkills) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:location IS NULL OR :location = '' OR
               LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%')))
        ORDER BY j.createdAt DESC
        """)
    List<Job> searchJobs(@Param("keyword") String keyword, @Param("location") String location);
}
