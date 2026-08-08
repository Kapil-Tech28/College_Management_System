package com.campusconnect.auth.dto;

public record UserResponse(Long id, String username, String email, String role, String firstName, String lastName) {}
