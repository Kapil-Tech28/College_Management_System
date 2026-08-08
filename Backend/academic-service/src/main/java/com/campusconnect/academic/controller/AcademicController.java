package com.campusconnect.academic.controller;

import com.campusconnect.academic.dto.*;
import com.campusconnect.academic.entity.*;
import com.campusconnect.academic.service.AcademicService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping({ "/academic", "/faculty" })
public class AcademicController {
    private final AcademicService s;

    public AcademicController(AcademicService s) {
        this.s = s;
    }

    @GetMapping("/branches")
    public List<Branch> branches() {
        return s.branches();
    }

    @PostMapping("/branches")
    @PreAuthorize("hasRole('ADMIN')")
    public Branch branch(@Valid @RequestBody BranchRequest x) {
        return s.createBranch(x);
    }

    @PutMapping("/branches/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Branch branch(@PathVariable Long id, @Valid @RequestBody BranchRequest x) {
        return s.updateBranch(id, x);
    }

    @DeleteMapping("/branches/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteBranch(@PathVariable Long id) {
        s.deleteBranch(id);
    }

    @GetMapping("/semesters")
    public List<Semester> semesters() {
        return s.semesters();
    }

    @PostMapping("/semesters")
    @PreAuthorize("hasRole('ADMIN')")
    public Semester semester(@Valid @RequestBody SemesterRequest x) {
        return s.createSemester(x);
    }

    @DeleteMapping("/semesters/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteSemester(@PathVariable Long id) {
        s.deleteSemester(id);
    }

    @GetMapping("/branch-subjects")
    public List<BranchSubject> branchSubjects(@RequestParam Long branchId, @RequestParam Long semesterId) {
        return s.branchSubjects(branchId, semesterId);
    }

    @PostMapping("/branch-subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public BranchSubject branchSubject(@Valid @RequestBody BranchSubjectRequest x) {
        return s.assignBranchSubject(x);
    }

    @GetMapping("/subjects")
    public List<Subject> subjects() {
        return s.subjects();
    }

    @PostMapping("/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public Subject subject(@Valid @RequestBody SubjectRequest x) {
        return s.createSubject(x);
    }

    @DeleteMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteSubject(@PathVariable Long id) {
        s.deleteSubject(id);
    }

    @GetMapping("/students")
    public List<Student> students() {
        return s.students();
    }

    @PostMapping("/students")
    @PreAuthorize("hasRole('ADMIN')")
    public Student student(@Valid @RequestBody StudentRequest x) {
        return s.createStudent(x);
    }

    @GetMapping("/faculty")
    public List<Faculty> faculty() {
        return s.faculty();
    }

    @PostMapping("/faculty")
    @PreAuthorize("hasRole('ADMIN')")
    public Faculty faculty(@Valid @RequestBody FacultyRequest x) {
        return s.createFaculty(x);
    }

    @GetMapping("/faculty-subjects")
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public List<FacultySubject> assignments(Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (admin) return s.facultySubjects();
        Object details = authentication.getDetails();
        return details instanceof Number number ? s.facultySubjectsForUser(number.longValue()) : List.of();
    }

    @PostMapping("/faculty-subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public FacultySubject assign(@Valid @RequestBody FacultySubjectRequest x) {
        return s.assign(x);
    }
}
