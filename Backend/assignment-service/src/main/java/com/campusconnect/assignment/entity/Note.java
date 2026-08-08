package com.campusconnect.assignment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Entity @Table(name = "notes") @Getter @Setter @NoArgsConstructor
public class Note {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(nullable = false) String title;
    @Column(columnDefinition = "TEXT") String description;
    @Column(name = "subject_id", nullable = false) Long subjectId;
    @Column(name = "file_path", nullable = false) String filePath;
    @Column(name = "uploaded_by_faculty_id", nullable = false) Long uploadedByFacultyId;
    @Column(name = "created_at", insertable = false, updatable = false) LocalDateTime createdAt;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Long getSubjectId() { return subjectId; }
    public String getFilePath() { return filePath; }
    public Long getUploadedByFacultyId() { return uploadedByFacultyId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setTitle(String value) { title = value; }
    public void setDescription(String value) { description = value; }
    public void setSubjectId(Long value) { subjectId = value; }
    public void setFilePath(String value) { filePath = value; }
    public void setUploadedByFacultyId(Long value) { uploadedByFacultyId = value; }
}
