package com.facultyassist.attendance;

import com.facultyassist.attendance.exception.InvalidExcelFormatException;
import com.facultyassist.attendance.model.Student;
import com.facultyassist.attendance.model.StudentUploadResponse;
import com.facultyassist.attendance.reader.StudentExcelReader;
import com.facultyassist.attendance.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Handles student master upload business logic.
 */
@Service
public class StudentService {
    private static final Logger logger = LoggerFactory.getLogger(StudentService.class);
    private static final int BATCH_SIZE = 300;

    private final StudentExcelReader studentExcelReader;
    private final StudentRepository studentRepository;

    /**
     * Constructs student service dependencies.
     *
     * @param studentExcelReader student Excel parser
     * @param studentRepository student repository
     */
    public StudentService(StudentExcelReader studentExcelReader, StudentRepository studentRepository) {
        this.studentExcelReader = studentExcelReader;
        this.studentRepository = studentRepository;
    }

    /**
     * Uploads and inserts student master data.
     *
     * @param file uploaded student Excel file
     * @return student upload summary
     * @throws IOException if file parsing fails
     */
    public StudentUploadResponse uploadStudents(MultipartFile file) throws IOException {
        String fileName = file == null ? "null" : file.getOriginalFilename();
        logger.info("Student master upload started. file='{}'", fileName);

        List<StudentExcelReader.StudentRow> rows = studentExcelReader.readStudentMasterFile(file);
        if (rows.isEmpty()) {
            throw new InvalidExcelFormatException("No student rows found in the file.");
        }

        int total = rows.size();
        int duplicates = 0;

        Map<Integer, StudentExcelReader.StudentRow> uniqueRows = new LinkedHashMap<>();
        for (StudentExcelReader.StudentRow row : rows) {
            if (uniqueRows.putIfAbsent(row.getUid(), row) != null) {
                duplicates++;
                logger.warn("Duplicate UID in uploaded student file skipped. uid={}", row.getUid());
            }
        }

        Set<Integer> existingUids = studentRepository.findAllById(uniqueRows.keySet()).stream()
            .map(Student::getUid)
            .collect(Collectors.toSet());
        duplicates += existingUids.size();

        List<Student> studentsToInsert = new ArrayList<>();
        for (StudentExcelReader.StudentRow row : uniqueRows.values()) {
            if (existingUids.contains(row.getUid())) {
                logger.warn("Duplicate student UID already exists in database. uid={}", row.getUid());
                continue;
            }
            studentsToInsert.add(new Student(row.getUid(), row.getName()));
        }

        int inserted = saveStudentsInBatch(studentsToInsert);
        int raceConditionDuplicates = studentsToInsert.size() - inserted;
        if (raceConditionDuplicates > 0) {
            duplicates += raceConditionDuplicates;
        }

        logger.info(
            "Student master upload completed. total={}, inserted={}, duplicates={}",
            total,
            inserted,
            duplicates
        );

        return new StudentUploadResponse(total, inserted, duplicates);
    }

    /**
     * Saves students in batches for large uploads.
     * Falls back to row-wise inserts when a batch conflict happens.
     *
     * @param students students to insert
     * @return inserted students count
     */
    private int saveStudentsInBatch(List<Student> students) {
        int inserted = 0;
        for (int start = 0; start < students.size(); start += BATCH_SIZE) {
            int end = Math.min(start + BATCH_SIZE, students.size());
            List<Student> batch = students.subList(start, end);

            try {
                studentRepository.saveAll(batch);
                studentRepository.flush();
                inserted += batch.size();
            } catch (DataIntegrityViolationException exception) {
                logger.warn("Student batch insert conflict detected. Falling back to row-wise insert for {} rows.", batch.size());
                inserted += saveStudentsOneByOne(batch);
            }
        }
        return inserted;
    }

    /**
     * Saves students one-by-one and skips duplicates.
     *
     * @param students students to insert
     * @return inserted students count
     */
    private int saveStudentsOneByOne(List<Student> students) {
        int inserted = 0;
        Set<Integer> seen = new HashSet<>();

        for (Student student : students) {
            if (!seen.add(student.getUid())) {
                continue;
            }

            try {
                studentRepository.saveAndFlush(student);
                inserted++;
            } catch (DataIntegrityViolationException exception) {
                logger.warn("Duplicate student skipped during fallback insert. uid={}", student.getUid());
            }
        }
        return inserted;
    }
}
