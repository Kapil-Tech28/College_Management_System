package com.campusconnect.academic.service;

import com.campusconnect.academic.dto.*;
import com.campusconnect.academic.entity.*;
import java.util.List;

public interface AcademicService {
    List<Branch> branches(); Branch createBranch(BranchRequest request); Branch updateBranch(Long id, BranchRequest request); void deleteBranch(Long id);
    List<Semester> semesters(); Semester createSemester(SemesterRequest request); void deleteSemester(Long id);
    List<BranchSubject> branchSubjects(Long branchId, Long semesterId); BranchSubject assignBranchSubject(BranchSubjectRequest request);
    List<Subject> subjects(); List<Subject> studentSubjects(Long userId); Subject createSubject(SubjectRequest request); void deleteSubject(Long id);
    List<Student> students(); Student createStudent(StudentRequest request);
    List<Faculty> faculty(); Faculty createFaculty(FacultyRequest request);
    List<FacultySubject> facultySubjects(); List<FacultySubject> facultySubjectsForUser(Long userId);
    FacultySubject assign(FacultySubjectRequest request);
}
