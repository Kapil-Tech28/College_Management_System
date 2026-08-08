package com.campusconnect.assignment.repository;

import com.campusconnect.assignment.entity.FacultySubjectReference;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FacultySubjectReferenceRepository extends JpaRepository<FacultySubjectReference, Long> {
    boolean existsByFacultyIdAndSubjectId(Long facultyId, Long subjectId);
}
