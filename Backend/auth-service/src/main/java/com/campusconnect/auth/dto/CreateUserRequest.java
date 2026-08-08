package com.campusconnect.auth.dto;

import jakarta.validation.constraints.*;

public record CreateUserRequest(
        @NotBlank @Size(max = 50) String username,
        @NotBlank @Email @Size(max = 100) String email,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotBlank @Pattern(regexp = "ADMIN|FACULTY|STUDENT") String role,
        @Size(max = 100) String firstName,
        @Size(max = 100) String lastName) {}
