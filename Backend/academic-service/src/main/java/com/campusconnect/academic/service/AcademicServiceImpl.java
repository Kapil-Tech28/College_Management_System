package com.campusconnect.academic.service;

import com.campusconnect.academic.dto.BranchRequest;
import com.campusconnect.academic.dto.BranchSubjectRequest;
import com.campusconnect.academic.dto.FacultyRequest;
import com.campusconnect.academic.dto.FacultySubjectRequest;
import com.campusconnect.academic.dto.SemesterRequest;
import com.campusconnect.academic.dto.StudentRequest;
import com.campusconnect.academic.dto.SubjectRequest;
import com.campusconnect.academic.entity.Branch;
import com.campusconnect.academic.entity.BranchSubject;
import com.campusconnect.academic.entity.Faculty;
import com.campusconnect.academic.entity.FacultySubject;
import com.campusconnect.academic.entity.Semester;
import com.campusconnect.academic.entity.Student;
import com.campusconnect.academic.entity.Subject;
import com.campusconnect.academic.mapper.AcademicMapper;
import com.campusconnect.academic.repository.BranchRepository;
import com.campusconnect.academic.repository.FacultyRepository;
import com.campusconnect.academic.repository.FacultySubjectRepository;
import com.campusconnect.academic.repository.SemesterRepository;
import com.campusconnect.academic.repository.StudentRepository;
import com.campusconnect.academic.repository.SubjectRepository;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

@Service
public class AcademicServiceImpl implements AcademicService {
    private final BranchRepository branches;
    private final SemesterRepository semesters;
    private final SubjectRepository subjects;
    private final StudentRepository students;
    private final FacultyRepository faculty;
    private final FacultySubjectRepository facultySubjects;
    private final com.campusconnect.academic.repository.BranchSubjectRepository branchSubjects;
    private final AcademicMapper mapper;

    public AcademicServiceImpl(BranchRepository branches, SemesterRepository semesters, SubjectRepository subjects,
                               StudentRepository students, FacultyRepository faculty,
                               FacultySubjectRepository facultySubjects, AcademicMapper mapper,
                               com.campusconnect.academic.repository.BranchSubjectRepository branchSubjects) {
        this.branches = branches; this.semesters = semesters; this.subjects = subjects; this.students = students;
        this.faculty = faculty; this.facultySubjects = facultySubjects; this.mapper = mapper; this.branchSubjects = branchSubjects;
    }

    @Override public List<Branch> branches() { return branches.findAll(); }
    @Override public Branch createBranch(BranchRequest request) { return branches.save(mapper.branch(request)); }
    @Override public Branch updateBranch(Long id, BranchRequest request) { Branch branch = mapper.branch(request); branch.setId(id); return branches.save(branch); }
    @Override public void deleteBranch(Long id) { branches.deleteById(id); }
    @Override public List<Semester> semesters() { return semesters.findAll(); }
    @Override public Semester createSemester(SemesterRequest request) {
        Semester semester = mapper.semester(request);
        return semesters.save(semester);
    }
    @Override public void deleteSemester(Long id) {
        if (!semesters.existsById(id)) throw new IllegalArgumentException("Semester not found");
        try { semesters.deleteById(id); }
        catch (DataIntegrityViolationException e) { throw new IllegalArgumentException("Semester cannot be deleted because it is used by academic records"); }
    }
    @Override public List<BranchSubject> branchSubjects(Long branchId, Long semesterId) {
        return branchSubjects.findByBranch_IdAndSemester_Id(branchId, semesterId);
    }
    @Override public BranchSubject assignBranchSubject(BranchSubjectRequest request) {
        Branch branch = branches.findById(request.branchId()).orElseThrow(() -> new IllegalArgumentException("Branch not found"));
        Semester semester = semesters.findById(request.semesterId()).orElseThrow(() -> new IllegalArgumentException("Semester not found"));
        Subject subject = subjects.findById(request.subjectId()).orElseThrow(() -> new IllegalArgumentException("Subject not found"));
        if (branchSubjects.existsByBranch_IdAndSemester_IdAndSubject_Id(branch.getId(), semester.getId(), subject.getId())) throw new IllegalArgumentException("Subject is already configured for this branch and semester");
        BranchSubject link = new BranchSubject(); link.setBranch(branch); link.setSemester(semester); link.setSubject(subject); return branchSubjects.save(link);
    }
    @Override public List<Subject> subjects() { return subjects.findAll(); }
    @Override public List<Subject> studentSubjects(Long userId) {
        Student student = students.findByUserId(userId).orElseThrow(() -> new IllegalArgumentException("Student academic record not found"));
        return branchSubjects.subjectsForStudent(student.getBranch().getId(), student.getCurrentSemester().getId());
    }
    @Override public Subject createSubject(SubjectRequest request) { return subjects.save(mapper.subject(request)); }
    @Override public void deleteSubject(Long id) {
        if (!subjects.existsById(id)) throw new IllegalArgumentException("Subject not found");
        try { subjects.deleteById(id); }
        catch (DataIntegrityViolationException e) { throw new IllegalArgumentException("Subject cannot be deleted because it is used by assignments or academic records"); }
    }
    @Override public List<Student> students() { return students.findAll(); }

    @Override
    public Student createStudent(StudentRequest request) {
        Student student = new Student();
        student.setUserId(request.userId());
        student.setRollNumber(request.rollNumber());
        student.setBranch(branches.findById(request.branchId()).orElseThrow(() -> new IllegalArgumentException("Branch not found")));
        Semester semester = semesters.findById(request.semesterId()).orElseThrow(() -> new IllegalArgumentException("Semester not found"));
        student.setCurrentSemester(semester);
        return students.save(student);
    }

    @Override public List<Faculty> faculty() { return faculty.findAll(); }

    @Override
    public Faculty createFaculty(FacultyRequest request) {
        Faculty record = new Faculty();
        record.setUserId(request.userId()); record.setEmployeeId(request.employeeId());
        record.setBranch(branches.findById(request.branchId()).orElseThrow(() -> new IllegalArgumentException("Branch not found")));
        return faculty.save(record);
    }

    @Override public List<FacultySubject> facultySubjects() { return facultySubjects.findAll(); }
    @Override public List<FacultySubject> facultySubjectsForUser(Long userId) {
        return facultySubjects.findAll().stream().filter(item -> item.getFaculty() != null && userId.equals(item.getFaculty().getUserId())).toList();
    }

    @Override
    public FacultySubject assign(FacultySubjectRequest request) {
        FacultySubject record = new FacultySubject();
        record.setFaculty(faculty.findById(request.facultyId()).orElseThrow(() -> new IllegalArgumentException("Faculty not found")));
        record.setSubject(subjects.findById(request.subjectId()).orElseThrow(() -> new IllegalArgumentException("Subject not found")));
        record.setBranch(branches.findById(request.branchId()).orElseThrow(() -> new IllegalArgumentException("Branch not found")));
        Semester semester = semesters.findById(request.semesterId()).orElseThrow(() -> new IllegalArgumentException("Semester not found"));
        if (!branchSubjects.existsByBranch_IdAndSemester_IdAndSubject_Id(request.branchId(), semester.getId(), request.subjectId())) throw new IllegalArgumentException("Subject is not configured for the selected branch and semester");
        if (!request.branchId().equals(record.getBranch().getId())) throw new IllegalArgumentException("Faculty does not belong to the selected branch");
        record.setSemester(semester);
        return facultySubjects.save(record);
    }
}
