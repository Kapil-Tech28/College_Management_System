package com.campusconnect.academic.repository;
import com.campusconnect.academic.entity.BranchSubject;
import com.campusconnect.academic.entity.Subject;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
public interface BranchSubjectRepository extends JpaRepository<BranchSubject,Long>{
 boolean existsByBranch_IdAndSemester_IdAndSubject_Id(Long branchId, Long semesterId, Long subjectId);
 List<BranchSubject> findByBranch_IdAndSemester_Id(Long branchId, Long semesterId);
 @Query("select link.subject from BranchSubject link where link.branch.id=:branchId and link.semester.id=:semesterId")
 List<Subject> subjectsForStudent(@Param("branchId")Long branchId,@Param("semesterId")Long semesterId);
}
