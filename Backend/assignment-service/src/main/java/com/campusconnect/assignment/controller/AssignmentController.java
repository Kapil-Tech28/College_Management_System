package com.campusconnect.assignment.controller;

import com.campusconnect.assignment.dto.AssignmentRequest;
import com.campusconnect.assignment.dto.SubmissionRequest;
import com.campusconnect.assignment.entity.Assignment;
import com.campusconnect.assignment.entity.AssignmentSubmission;
import com.campusconnect.assignment.entity.Note;
import com.campusconnect.assignment.service.AssignmentService;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/assignments")
public class AssignmentController {
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;
    private final AssignmentService service;
    private final Path root = Path.of("uploads");

    public AssignmentController(AssignmentService service) {
        this.service = service;
        try { Files.createDirectories(root.resolve("notes")); Files.createDirectories(root.resolve("assignments")); Files.createDirectories(root.resolve("submissions")); }
        catch (IOException exception) { throw new IllegalStateException("Unable to create upload directories", exception); }
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('FACULTY')")
    public Assignment create(@RequestBody AssignmentRequest request, Authentication authentication) {
        Long facultyId = service.facultyIdForUser(userId(authentication));
        return service.create(new AssignmentRequest(request.title(), request.description(), request.subjectId(), facultyId, request.dueDate(), request.maxMarks()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FACULTY')")
    public Assignment createWithFile(@RequestParam String title, @RequestParam(required = false, defaultValue = "") String description,
                                     @RequestParam Long subjectId, @RequestParam(required = false) Long facultyId,
                                     @RequestParam String dueDate, @RequestParam(defaultValue = "100") Integer maxMarks,
                                     @RequestPart(required = false) MultipartFile file, Authentication authentication) throws IOException {
        Assignment assignment = new Assignment(); assignment.setTitle(title); assignment.setDescription(description); assignment.setSubjectId(subjectId);
        assignment.setFacultyId(service.facultyIdForUser(userId(authentication))); assignment.setDueDate(LocalDateTime.parse(dueDate)); assignment.setMaxMarks(maxMarks);
        if (file != null && !file.isEmpty()) { validateFile(file); assignment.setFilePath(copyFile(file, "assignments")); }
        return service.save(assignment);
    }

    @GetMapping
    public List<Assignment> all(Authentication authentication) { return service.allForRole(role(authentication), userId(authentication)); }

    @PostMapping(value = "/notes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FACULTY')")
    public Note uploadNote(@RequestParam String title, @RequestParam(required = false, defaultValue = "") String description,
                           @RequestParam Long subjectId, @RequestParam(required = false) Long uploadedByFacultyId,
                           @RequestPart MultipartFile file, Authentication authentication) throws IOException {
        validateFile(file); Note note = new Note(); note.setTitle(title); note.setDescription(description); note.setSubjectId(subjectId);
        note.setUploadedByFacultyId(service.facultyIdForUser(userId(authentication))); note.setFilePath(copyFile(file, "notes")); return service.saveNote(note);
    }

    @GetMapping("/notes")
    public List<Note> noteList(Authentication authentication) { return service.notesForRole(role(authentication), userId(authentication)); }

    @GetMapping("/notes/{id}/download")
    public ResponseEntity<Resource> downloadNote(@PathVariable Long id) throws IOException { return download(service.findNote(id).getFilePath()); }

    @PostMapping(value = "/{id}/submissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public AssignmentSubmission submit(@PathVariable Long id, @RequestParam(required = false) Long studentId,
                                        @RequestPart MultipartFile file, Authentication authentication) throws IOException {
        Long currentStudentId = service.studentIdForUser(userId(authentication));
        validateSubmission(id, currentStudentId);
        validateFile(file); AssignmentSubmission submission = new AssignmentSubmission(); submission.setAssignmentId(id);
        submission.setStudentId(currentStudentId); submission.setFilePath(copyFile(file, "submissions")); return service.saveSubmission(submission);
    }

    @PostMapping(value = "/submissions", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public AssignmentSubmission submitJson(@RequestBody SubmissionRequest request, Authentication authentication) {
        Long currentStudentId = service.studentIdForUser(userId(authentication));
        validateSubmission(request.assignmentId(), currentStudentId);
        return service.saveSubmission(new SubmissionRequest(request.assignmentId(), currentStudentId, request.filePath()));
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<AssignmentSubmission> submissionList(@PathVariable Long id, Authentication authentication) {
        verifyFacultyOwnership(id, authentication); return service.submissions(id);
    }

    @PatchMapping("/{assignmentId}/submissions/{submissionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public AssignmentSubmission mark(@PathVariable Long assignmentId, @PathVariable Long submissionId,
                                      @RequestParam Integer marksObtained, @RequestParam(required = false, defaultValue = "") String feedback,
                                      Authentication authentication) {
        verifyFacultyOwnership(assignmentId, authentication); return service.mark(submissionId, marksObtained, feedback);
    }

    @GetMapping("/{id}/submissions/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public List<AssignmentSubmission> status(@PathVariable Long id, @RequestParam(required = false) Long studentId, Authentication authentication) {
        if ("STUDENT".equals(role(authentication))) return service.submissions(id, service.studentIdForUser(userId(authentication)));
        return studentId == null ? service.submissions(id) : service.submissions(id, studentId);
    }

    private void verifyFacultyOwnership(Long assignmentId, Authentication authentication) {
        if ("ADMIN".equals(role(authentication))) return;
        Long facultyId = service.facultyIdForUser(userId(authentication));
        if (!facultyId.equals(service.find(assignmentId).getFacultyId())) throw new org.springframework.security.access.AccessDeniedException("Assignment is not owned by this faculty member");
    }

    private Long userId(Authentication authentication) { return authentication != null && authentication.getDetails() instanceof Number n ? n.longValue() : null; }
    private String role(Authentication authentication) {
        String role = authentication == null ? "" : authentication.getAuthorities().stream().findFirst().map(Object::toString).orElse("");
        return role.startsWith("ROLE_") ? role.substring(5) : role;
    }
    private String copyFile(MultipartFile file, String folder) throws IOException { Path path = root.resolve(folder).resolve(UUID.randomUUID() + "-" + safe(file.getOriginalFilename())); Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING); return path.toString(); }
    private ResponseEntity<Resource> download(String file) { if (file == null || file.isBlank()) return ResponseEntity.notFound().build(); Resource resource = new FileSystemResource(file); return resource.exists() ? ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM).body(resource) : ResponseEntity.notFound().build(); }
    private void validateFile(MultipartFile file) { if (file == null || file.isEmpty() || file.getSize() > MAX_FILE_SIZE) throw new IllegalArgumentException("File is required and must be at most 10 MB"); }
    private void validateSubmission(Long assignmentId, Long studentId) { if (!service.studentCanSubmit(assignmentId, studentId)) throw new org.springframework.security.access.AccessDeniedException("Assignment is not available to this student"); if (service.submissionExists(assignmentId, studentId)) throw new IllegalArgumentException("This assignment has already been submitted"); }
    private String safe(String name) { return name == null ? "file" : name.replaceAll("[^a-zA-Z0-9._-]", "_"); }
}
