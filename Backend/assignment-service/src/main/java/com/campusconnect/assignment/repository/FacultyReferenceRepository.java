package com.campusconnect.assignment.repository;

import com.campusconnect.assignment.entity.FacultyReference;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FacultyReferenceRepository extends JpaRepository<FacultyReference, Long> {
    Optional<FacultyReference> findByUserId(Long userId);
}
