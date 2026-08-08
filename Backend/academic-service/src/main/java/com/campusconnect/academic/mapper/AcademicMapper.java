package com.campusconnect.academic.mapper;

import com.campusconnect.academic.dto.*;
import com.campusconnect.academic.entity.*;
import org.springframework.stereotype.Component;

@Component
public class AcademicMapper {
    public Branch branch(BranchRequest x){ Branch e=new Branch(); e.setCode(x.code()); e.setName(x.name()); return e; }
    public Semester semester(SemesterRequest x){ Semester e=new Semester(); e.setSemesterNumber(x.semesterNumber()); e.setName(x.name()); return e; }
    public Subject subject(SubjectRequest x){ Subject e=new Subject(); e.setCode(x.code()); e.setName(x.name()); e.setCredits(x.credits()); return e; }
}
