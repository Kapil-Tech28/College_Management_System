package com.campusconnect.academic.controller;

import com.campusconnect.academic.entity.Subject;
import com.campusconnect.academic.service.AcademicService;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/student")
public class StudentAcademicController {
    private final AcademicService service;
    public StudentAcademicController(AcademicService service) { this.service = service; }

    @GetMapping("/subjects")
    public List<Subject> subjects(Authentication authentication) {
        if (!(authentication.getDetails() instanceof Number userId)) throw new IllegalArgumentException("Authenticated user identity is unavailable");
        return service.studentSubjects(userId.longValue());
    }
}
