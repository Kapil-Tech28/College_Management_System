package com.campusconnect.academic.dto;

import jakarta.validation.constraints.*;

public record SemesterRequest(@NotNull @Min(1) @Max(20) Integer semesterNumber, @NotBlank @Size(max=50) String name) {}
