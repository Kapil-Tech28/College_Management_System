package com.campusconnect.assignment.repository;

import com.campusconnect.assignment.entity.Assignment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByFacultyId(Long facultyId);

    @Query(value = "SELECT a.* FROM assignments a JOIN branch_subjects bs ON bs.subject_id = a.subject_id JOIN students s ON s.branch_id = bs.branch_id AND s.current_semester_id = bs.semester_id WHERE s.user_id = ?1", nativeQuery = true)
    List<Assignment> findVisibleToStudent(Long userId);
    @Query(value = "SELECT EXISTS(SELECT 1 FROM assignments a JOIN branch_subjects bs ON bs.subject_id = a.subject_id JOIN students s ON s.branch_id = bs.branch_id AND s.current_semester_id = bs.semester_id WHERE a.id = ?1 AND s.id = ?2)", nativeQuery = true)
    boolean isVisibleToStudent(Long assignmentId, Long studentId);
}
