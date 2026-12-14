package com.smartjobportal.repository;

import com.smartjobportal.entity.Application;
import com.smartjobportal.entity.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    boolean existsByJobIdAndSeekerId(Long jobId, Long seekerId);

    Optional<Application> findByJobIdAndSeekerId(Long jobId, Long seekerId);

    @Query("SELECT a FROM Application a JOIN FETCH a.seeker WHERE a.job.id = :jobId ORDER BY a.matchScore DESC, a.appliedAt DESC")
    List<Application> findByJobIdWithSeeker(@Param("jobId") Long jobId);

    @Query("SELECT a FROM Application a JOIN FETCH a.job j JOIN FETCH j.employer WHERE a.seeker.id = :seekerId ORDER BY a.appliedAt DESC")
    List<Application> findBySeekerIdWithJob(@Param("seekerId") Long seekerId);

    List<Application> findBySeekerIdAndStatus(Long seekerId, ApplicationStatus status);

    @Query("SELECT a FROM Application a JOIN FETCH a.job j JOIN FETCH a.seeker s WHERE j.employer.id = :employerId")
    List<Application> findByEmployerIdWithJobAndSeeker(@Param("employerId") Long employerId);
}
