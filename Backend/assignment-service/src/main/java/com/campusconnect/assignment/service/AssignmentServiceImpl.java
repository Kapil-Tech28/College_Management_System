package com.campusconnect.assignment.service;

import com.campusconnect.assignment.dto.AssignmentRequest;
import com.campusconnect.assignment.dto.SubmissionRequest;
import com.campusconnect.assignment.entity.Assignment;
import com.campusconnect.assignment.entity.AssignmentSubmission;
import com.campusconnect.assignment.entity.Note;
import com.campusconnect.assignment.mapper.AssignmentMapper;
import com.campusconnect.assignment.repository.AssignmentRepository;
import com.campusconnect.assignment.repository.FacultyReferenceRepository;
import com.campusconnect.assignment.repository.FacultySubjectReferenceRepository;
import com.campusconnect.assignment.repository.NoteRepository;
import com.campusconnect.assignment.repository.StudentReferenceRepository;
import com.campusconnect.assignment.repository.SubmissionRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AssignmentServiceImpl implements AssignmentService {
    private final AssignmentRepository assignments;
    private final NoteRepository notes;
    private final SubmissionRepository submissions;
    private final AssignmentMapper mapper;
    private final FacultyReferenceRepository facultyReferences;
    private final FacultySubjectReferenceRepository facultySubjects;
    private final StudentReferenceRepository studentReferences;

    public AssignmentServiceImpl(AssignmentRepository assignments, NoteRepository notes,
                                 SubmissionRepository submissions, AssignmentMapper mapper,
                                 FacultyReferenceRepository facultyReferences,
                                 FacultySubjectReferenceRepository facultySubjects,
                                 StudentReferenceRepository studentReferences) {
        this.assignments = assignments;
        this.notes = notes;
        this.submissions = submissions;
        this.mapper = mapper;
        this.facultyReferences = facultyReferences;
        this.facultySubjects = facultySubjects;
        this.studentReferences = studentReferences;
    }

    @Override public Assignment create(AssignmentRequest request) {
        validateTeachingAssignment(request.facultyId(), request.subjectId());
        return assignments.save(mapper.assignment(request));
    }
    @Override public Assignment save(Assignment assignment) {
        validateTeachingAssignment(assignment.getFacultyId(), assignment.getSubjectId());
        return assignments.save(assignment);
    }
    @Override public Assignment find(Long id) { return assignments.findById(id).orElseThrow(() -> new IllegalArgumentException("Assignment not found")); }
    @Override public List<Assignment> allForRole(String role, Long userId) {
        String normalizedRole = normalizeRole(role);
        if ("ADMIN".equals(normalizedRole)) return assignments.findAll();
        if ("FACULTY".equals(normalizedRole)) return facultyReferences.findByUserId(userId).map(f -> assignments.findByFacultyId(f.getId())).orElse(List.of());
        return assignments.findVisibleToStudent(userId);
    }
    @Override public Note saveNote(Note note) {
        validateTeachingAssignment(note.getUploadedByFacultyId(), note.getSubjectId());
        return notes.save(note);
    }
    @Override public Note findNote(Long id) { return notes.findById(id).orElseThrow(() -> new IllegalArgumentException("Note not found")); }
    @Override public List<Note> notesForRole(String role, Long userId) {
        String normalizedRole = normalizeRole(role);
        if ("ADMIN".equals(normalizedRole)) return notes.findAll();
        if ("FACULTY".equals(normalizedRole)) return facultyReferences.findByUserId(userId).map(f -> notes.findByUploadedByFacultyId(f.getId())).orElse(List.of());
        return notes.findVisibleToStudent(userId);
    }
    @Override public List<AssignmentSubmission> submissions(Long id) { return submissions.findByAssignmentId(id); }
    @Override public List<AssignmentSubmission> submissions(Long id, Long studentId) { return submissions.findByAssignmentIdAndStudentId(id, studentId); }
    @Override public AssignmentSubmission saveSubmission(SubmissionRequest request) { return submissions.save(mapper.submission(request)); }
    @Override public AssignmentSubmission saveSubmission(AssignmentSubmission submission) { return submissions.save(submission); }
    @Override public boolean studentCanSubmit(Long assignmentId, Long studentId) { return assignments.isVisibleToStudent(assignmentId, studentId); }
    @Override public boolean submissionExists(Long assignmentId, Long studentId) { return submissions.existsByAssignmentIdAndStudentId(assignmentId, studentId); }
    public Long facultyIdForUser(Long userId) { return facultyReferences.findByUserId(userId).map(f -> f.getId()).orElseThrow(() -> new IllegalArgumentException("Faculty academic record not found")); }
    public Long studentIdForUser(Long userId) { return studentReferences.findByUserId(userId).map(s -> s.getId()).orElseThrow(() -> new IllegalArgumentException("Student academic record not found")); }

    private void validateTeachingAssignment(Long facultyId, Long subjectId) {
        if (facultyId == null || subjectId == null || !facultySubjects.existsByFacultyIdAndSubjectId(facultyId, subjectId)) {
            throw new IllegalArgumentException("Faculty is not assigned to this subject");
        }
    }

    private String normalizeRole(String role) {
        if (role == null) return "";
        return role.startsWith("ROLE_") ? role.substring(5) : role;
    }

    @Override
    public AssignmentSubmission mark(Long id, Integer marks, String feedback) {
        AssignmentSubmission submission = submissions.findById(id).orElseThrow(() -> new IllegalArgumentException("Submission not found"));
        Assignment assignment = find(submission.getAssignmentId());
        if (marks == null || marks < 0 || marks > assignment.getMaxMarks()) throw new IllegalArgumentException("Marks must be between 0 and the assignment maximum");
        submission.setMarksObtained(marks);
        submission.setFeedback(feedback);
        submission.setStatus("REVIEWED");
        return submissions.save(submission);
    }
}
