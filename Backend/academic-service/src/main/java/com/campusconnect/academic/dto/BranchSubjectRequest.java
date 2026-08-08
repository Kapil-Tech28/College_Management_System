package com.campusconnect.academic.dto;

import jakarta.validation.constraints.NotNull;

public record BranchSubjectRequest(@NotNull Long branchId, @NotNull Long semesterId, @NotNull Long subjectId) {}
