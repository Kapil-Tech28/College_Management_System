package com.campusconnect.assignment.service;

import com.campusconnect.assignment.dto.AssignmentRequest;
import com.campusconnect.assignment.dto.SubmissionRequest;
import com.campusconnect.assignment.entity.Assignment;
import com.campusconnect.assignment.entity.AssignmentSubmission;
import com.campusconnect.assignment.entity.Note;
import java.util.List;

public interface AssignmentService {
    Assignment create(AssignmentRequest request);
    Assignment save(Assignment assignment);
    List<Assignment> allForRole(String role, Long userId);
    Long facultyIdForUser(Long userId);
    Long studentIdForUser(Long userId);
    Assignment find(Long id);
    Note saveNote(Note note);
    Note findNote(Long id);
    List<Note> notesForRole(String role, Long userId);
    List<AssignmentSubmission> submissions(Long id);
    List<AssignmentSubmission> submissions(Long id, Long studentId);
    AssignmentSubmission saveSubmission(SubmissionRequest request);
    AssignmentSubmission saveSubmission(AssignmentSubmission submission);
    boolean studentCanSubmit(Long assignmentId, Long studentId);
    boolean submissionExists(Long assignmentId, Long studentId);
    AssignmentSubmission mark(Long id, Integer marks, String feedback);
}
