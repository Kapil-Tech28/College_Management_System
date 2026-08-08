package com.campusconnect.assignment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "faculty_subjects")
@NoArgsConstructor
public class FacultySubjectReference {
    @Id private Long id;
    @Column(name = "faculty_id", nullable = false) private Long facultyId;
    @Column(name = "subject_id", nullable = false) private Long subjectId;
    public Long getId() { return id; }
    public Long getFacultyId() { return facultyId; }
    public Long getSubjectId() { return subjectId; }
}
