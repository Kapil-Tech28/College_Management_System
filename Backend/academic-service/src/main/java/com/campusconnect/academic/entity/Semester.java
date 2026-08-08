package com.campusconnect.academic.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="semesters") @Getter @Setter @NoArgsConstructor
public class Semester {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
    @Column(name="semester_number", nullable=false) Integer semesterNumber;
    @Column(nullable=false) String name;

    public void setId(Long x){id=x;} public void setSemesterNumber(Integer x){semesterNumber=x;} public void setName(String x){name=x;}
    public Long getId(){return id;} public Integer getSemesterNumber(){return semesterNumber;} public String getName(){return name;}
}
