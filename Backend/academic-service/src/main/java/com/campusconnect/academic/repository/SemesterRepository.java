package com.campusconnect.academic.repository;

import com.campusconnect.academic.entity.Semester;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SemesterRepository extends JpaRepository<Semester, Long> {
}
