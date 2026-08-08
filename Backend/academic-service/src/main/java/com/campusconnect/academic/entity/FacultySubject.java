package com.campusconnect.academic.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "faculty_subjects")
@Getter @Setter @NoArgsConstructor
public class FacultySubject {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @ManyToOne @JoinColumn(name = "faculty_id") Faculty faculty;
    @ManyToOne @JoinColumn(name = "subject_id") Subject subject;
    @ManyToOne @JoinColumn(name = "branch_id") Branch branch;
    @ManyToOne @JoinColumn(name = "semester_id") Semester semester;

    public void setId(Long id) { this.id = id; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public void setBranch(Branch branch) { this.branch = branch; }
    public void setSemester(Semester semester) { this.semester = semester; }
    public Long getId() { return id; }
    public Faculty getFaculty() { return faculty; }
    public Subject getSubject() { return subject; }
    public Branch getBranch() { return branch; }
    public Semester getSemester() { return semester; }
}
