package com.campusconnect.assignment.dto; import jakarta.validation.constraints.*; public record SubmissionRequest(@NotNull Long assignmentId,@NotNull Long studentId,@NotBlank String filePath){}
