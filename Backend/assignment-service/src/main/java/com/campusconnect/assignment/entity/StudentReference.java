package com.campusconnect.assignment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "students")
@NoArgsConstructor
public class StudentReference {
    @Id private Long id;
    @Column(name = "user_id", nullable = false) private Long userId;
    @Column(name = "branch_id", nullable = false) private Long branchId;
    @Column(name = "current_semester_id", nullable = false) private Long currentSemesterId;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public Long getBranchId() { return branchId; }
    public Long getCurrentSemesterId() { return currentSemesterId; }
}
