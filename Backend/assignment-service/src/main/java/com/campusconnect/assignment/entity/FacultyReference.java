package com.campusconnect.assignment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "faculty")
@NoArgsConstructor
public class FacultyReference {
    @Id private Long id;
    @Column(name = "user_id", nullable = false) private Long userId;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
}
