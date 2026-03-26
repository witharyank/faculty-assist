package com.facultyassist.attendance.repository;

import com.facultyassist.attendance.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository for student persistence operations.
 */
@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {
}
