package com.campusconnect.assignment.repository;

import com.campusconnect.assignment.entity.Note;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByUploadedByFacultyId(Long facultyId);

    @Query(value = "SELECT n.* FROM notes n JOIN branch_subjects bs ON bs.subject_id = n.subject_id JOIN students s ON s.branch_id = bs.branch_id AND s.current_semester_id = bs.semester_id WHERE s.user_id = ?1", nativeQuery = true)
    List<Note> findVisibleToStudent(Long userId);
}
