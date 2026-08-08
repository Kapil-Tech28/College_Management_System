package com.campusconnect.assignment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Entity @Table(name = "assignment_submissions") @Getter @Setter @NoArgsConstructor
public class AssignmentSubmission {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(name = "assignment_id", nullable = false) Long assignmentId;
    @Column(name = "student_id", nullable = false) Long studentId;
    @Column(name = "submission_date", insertable = false, updatable = false) LocalDateTime submissionDate;
    @Column(name = "file_path", nullable = false) String filePath;
    @Column(name = "marks_obtained") Integer marksObtained;
    @Column(columnDefinition = "TEXT") String feedback;
    @Column(nullable = false) String status = "SUBMITTED";

    public Long getId() { return id; }
    public Long getAssignmentId() { return assignmentId; }
    public Long getStudentId() { return studentId; }
    public LocalDateTime getSubmissionDate() { return submissionDate; }
    public String getFilePath() { return filePath; }
    public Integer getMarksObtained() { return marksObtained; }
    public String getFeedback() { return feedback; }
    public String getStatus() { return status; }
    public void setAssignmentId(Long value) { assignmentId = value; }
    public void setStudentId(Long value) { studentId = value; }
    public void setFilePath(String value) { filePath = value; }
    public void setMarksObtained(Integer value) { marksObtained = value; }
    public void setFeedback(String value) { feedback = value; }
    public void setStatus(String value) { status = value; }
}
