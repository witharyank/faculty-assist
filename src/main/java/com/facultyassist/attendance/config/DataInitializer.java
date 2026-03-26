package com.facultyassist.attendance.config;

import com.facultyassist.attendance.model.Student;
import com.facultyassist.attendance.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Seeds initial student master data on startup when student table is empty.
 */
@Component
public class DataInitializer implements CommandLineRunner {
    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final StudentRepository studentRepository;

    /**
     * Constructs initializer dependencies.
     *
     * @param studentRepository student repository
     */
    public DataInitializer(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    /**
     * Runs once on application startup to seed student records if none exist.
     *
     * @param args startup args
     */
    @Override
    @Transactional
    public void run(String... args) {
        if (studentRepository.count() > 0) {
            logger.info("Student seed skipped. Existing students found in database.");
            return;
        }

        List<Student> students = new ArrayList<>();
        for (int uid = 1; uid <= 50; uid++) {
            students.add(new Student(uid, "Student" + uid));
        }

        studentRepository.saveAll(students);
        logger.info("Seeded 50 students");
    }
}
