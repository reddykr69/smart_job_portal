package com.smartjobportal.dto;

import com.smartjobportal.entity.Role;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public class AdminDtos {

    public record AdminStatsResponse(
        long totalUsers,
        long totalSeekers,
        long totalEmployers,
        long totalAdmins,
        long totalJobs,
        long totalApplications,
        long totalVerifiedSkills
    ) {}

    public record AdminUserResponse(
        Long id,
        String fullName,
        String phone,
        String email,
        Role role,
        String education,
        Integer experienceYears,
        String skills,
        boolean hasResume,
        String resumeUrl,
        long verifiedSkillsCount,
        LocalDateTime createdAt
    ) {}

    public record AdminCreateUserRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must be exactly 10 digits")
        String phone,

        @NotBlank(message = "Email is required")
        @Email(message = "Please enter a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotNull(message = "Role is required")
        Role role,

        String education,

        @Min(value = 0, message = "Experience years cannot be negative")
        Integer experienceYears,

        String skills
    ) {}

    public record AdminUpdateUserRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
        String fullName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must be exactly 10 digits")
        String phone,

        @NotNull(message = "Role is required")
        Role role,

        String education,

        @Min(value = 0, message = "Experience years cannot be negative")
        Integer experienceYears,

        String skills,

        @Size(min = 8, message = "New password must be at least 8 characters")
        String newPassword
    ) {}
}
