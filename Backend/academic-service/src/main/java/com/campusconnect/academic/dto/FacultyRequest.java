package com.campusconnect.academic.dto; import jakarta.validation.constraints.*; public record FacultyRequest(@NotNull Long userId,@NotBlank @Size(max=50) String employeeId,@NotNull Long branchId){}
