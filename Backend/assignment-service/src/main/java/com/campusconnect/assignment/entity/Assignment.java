package com.campusconnect.assignment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Entity @Table(name = "assignments") @Getter @Setter @NoArgsConstructor
public class Assignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false) String title;
    @Column(columnDefinition = "TEXT") String description;
    @Column(name = "subject_id", nullable = false) Long subjectId;
    @Column(name = "faculty_id", nullable = false) Long facultyId;
    @Column(name = "due_date", nullable = false) LocalDateTime dueDate;
    @Column(name = "max_marks", nullable = false) Integer maxMarks = 100;
    @Column(name = "file_path") String filePath;
    @Column(name = "created_at", insertable = false, updatable = false) LocalDateTime createdAt;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Long getSubjectId() { return subjectId; }
    public Long getFacultyId() { return facultyId; }
    public LocalDateTime getDueDate() { return dueDate; }
    public Integer getMaxMarks() { return maxMarks; }
    public String getFilePath() { return filePath; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setTitle(String value) { title = value; }
    public void setDescription(String value) { description = value; }
    public void setSubjectId(Long value) { subjectId = value; }
    public void setFacultyId(Long value) { facultyId = value; }
    public void setDueDate(LocalDateTime value) { dueDate = value; }
    public void setMaxMarks(Integer value) { maxMarks = value; }
    public void setFilePath(String value) { filePath = value; }
}
