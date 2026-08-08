package com.campusconnect.academic.repository;
import com.campusconnect.academic.entity.Student;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface StudentRepository extends JpaRepository<Student,Long>{ Optional<Student> findByUserId(Long userId); }
