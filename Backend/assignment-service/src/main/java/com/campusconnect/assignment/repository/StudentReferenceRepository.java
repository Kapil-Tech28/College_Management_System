package com.campusconnect.assignment.repository;

import com.campusconnect.assignment.entity.StudentReference;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentReferenceRepository extends JpaRepository<StudentReference, Long> {
    Optional<StudentReference> findByUserId(Long userId);
}
