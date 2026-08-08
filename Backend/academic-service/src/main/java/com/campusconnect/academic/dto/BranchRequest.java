package com.campusconnect.academic.dto; import jakarta.validation.constraints.*; public record BranchRequest(@NotBlank @Size(max=20) String code,@NotBlank @Size(max=100) String name){}
