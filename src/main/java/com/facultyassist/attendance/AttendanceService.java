package com.facultyassist.attendance;

import com.facultyassist.attendance.exception.InvalidExcelFormatException;
import com.facultyassist.attendance.model.Attendance;
import com.facultyassist.attendance.model.AttendanceUploadResponse;
import com.facultyassist.attendance.model.AttendanceReportRow;
import com.facultyassist.attendance.model.Student;
import com.facultyassist.attendance.reader.AttendanceExcelReader;
import com.facultyassist.attendance.repository.AttendanceRepository;
import com.facultyassist.attendance.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Encapsulates attendance business logic for the REST API.
 */
@Service
public class AttendanceService {
    private static final Logger logger = LoggerFactory.getLogger(AttendanceService.class);
    private static final int ATTENDANCE_BATCH_SIZE = 250;

    private final AttendanceExcelReader attendanceExcelReader;
    private final StudentRepository studentRepository;
    private final AttendanceRepository attendanceRepository;

    /**
     * Constructs service with required collaborators.
     *
     * @param attendanceExcelReader attendance Excel parser component
     * @param studentRepository    student persistence repository
     * @param attendanceRepository attendance persistence repository
     */
    public AttendanceService(
        AttendanceExcelReader attendanceExcelReader,
        StudentRepository studentRepository,
        AttendanceRepository attendanceRepository
    ) {
        this.attendanceExcelReader = attendanceExcelReader;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
    }

    /**
     * Imports attendance rows from an Excel file and stores them in database.
     *
     * @param file           uploaded .xlsx file
     * @param attendanceDate date to attach with imported attendance records
     * @return upload summary payload
     * @throws IOException if file parsing fails
     */
    public AttendanceUploadResponse processExcelFile(MultipartFile file, LocalDate attendanceDate) throws IOException {
        String fileName = file == null ? "null" : file.getOriginalFilename();
        logger.info("Attendance upload started. file='{}', date={}", fileName, attendanceDate);

        int insertedAttendance = 0;
        int duplicateEntries = 0;
        int unknownStudents = 0;

        AttendanceExcelReader.AttendanceParseResult parseResult = attendanceExcelReader.readAttendanceFile(file);
        List<AttendanceExcelReader.AttendanceRow> rows = parseResult.getValidRows();
        if (parseResult.getProcessedRows() == 0) {
            throw new InvalidExcelFormatException("No attendance rows found in the file.");
        }

        Map<Integer, AttendanceExcelReader.AttendanceRow> uniqueRows = new LinkedHashMap<>();
        for (AttendanceExcelReader.AttendanceRow row : rows) {
            if (uniqueRows.putIfAbsent(row.getUid(), row) != null) {
                duplicateEntries++;
                logger.warn("Duplicate row skipped from upload payload. uid={}, date={}", row.getUid(), attendanceDate);
            }
        }

        Map<Integer, Student> studentByUid = studentRepository.findAllById(uniqueRows.keySet())
            .stream()
            .collect(Collectors.toMap(Student::getUid, Function.identity()));

        List<AttendanceExcelReader.AttendanceRow> knownStudentRows = new ArrayList<>();
        for (AttendanceExcelReader.AttendanceRow row : uniqueRows.values()) {
            if (!studentByUid.containsKey(row.getUid())) {
                unknownStudents++;
                logger.warn("Unknown student UID in attendance file skipped. uid={}, date={}", row.getUid(), attendanceDate);
                continue;
            }
            knownStudentRows.add(row);
        }

        Set<Integer> existingAttendanceUids = new HashSet<>();
        if (!knownStudentRows.isEmpty()) {
            existingAttendanceUids.addAll(
                attendanceRepository.findExistingUidsForDate(
                    attendanceDate,
                    knownStudentRows.stream().map(AttendanceExcelReader.AttendanceRow::getUid).collect(Collectors.toSet())
                )
            );
        }
        duplicateEntries += existingAttendanceUids.size();

        List<Attendance> attendancesToInsert = new ArrayList<>();
        for (AttendanceExcelReader.AttendanceRow row : knownStudentRows) {
            if (existingAttendanceUids.contains(row.getUid())) {
                logger.warn("Duplicate attendance skipped (already exists). uid={}, date={}", row.getUid(), attendanceDate);
                continue;
            }

            Student student = studentByUid.get(row.getUid());
            if (student != null) {
                attendancesToInsert.add(new Attendance(0, student, attendanceDate, row.getStatus()));
            }
        }

        insertedAttendance = saveAttendanceInBatch(attendancesToInsert);
        int runtimeDuplicates = attendancesToInsert.size() - insertedAttendance;
        if (runtimeDuplicates > 0) {
            duplicateEntries += runtimeDuplicates;
        }

        logger.info(
            "Attendance upload completed. processed={}, inserted={}, duplicates={}, invalid={}, unknownStudents={}",
            parseResult.getProcessedRows(),
            insertedAttendance,
            duplicateEntries,
            parseResult.getInvalidRows(),
            unknownStudents
        );

        String responseMessage = null;
        if (insertedAttendance == 0 && duplicateEntries > 0) {
            responseMessage = "All records already exist for this date. Try a different date.";
        }

        return new AttendanceUploadResponse(
            attendanceDate,
            parseResult.getProcessedRows(),
            insertedAttendance,
            duplicateEntries,
            parseResult.getInvalidRows(),
            unknownStudents,
            responseMessage
        );
    }

    /**
     * Returns attendance report for all students.
     *
     * @return report rows with percentage values
     */
    @Transactional(readOnly = true)
    public List<AttendanceReportRow> getAttendanceReport() {
        return attendanceRepository.fetchAttendanceReport();
    }

    /**
     * Inserts attendance entries using batched save operations.
     * Falls back to per-record insert when a batch encounters duplicate constraint violations.
     *
     * @param attendances attendance entries to insert
     * @return successfully inserted attendance count
     */
    private int saveAttendanceInBatch(List<Attendance> attendances) {
        int insertedCount = 0;
        for (int start = 0; start < attendances.size(); start += ATTENDANCE_BATCH_SIZE) {
            int end = Math.min(start + ATTENDANCE_BATCH_SIZE, attendances.size());
            List<Attendance> batch = attendances.subList(start, end);
            try {
                attendanceRepository.saveAll(batch);
                attendanceRepository.flush();
                insertedCount += batch.size();
            } catch (DataIntegrityViolationException exception) {
                logger.warn("Batch insert conflict detected. Falling back to row-wise insert for {} records.", batch.size());
                insertedCount += saveAttendancesIndividually(batch);
            }
        }
        return insertedCount;
    }

    /**
     * Attempts to save attendance records one-by-one.
     * Duplicate records are skipped gracefully.
     *
     * @param attendances attendance entries to insert
     * @return successfully inserted attendance count
     */
    private int saveAttendancesIndividually(List<Attendance> attendances) {
        int insertedCount = 0;
        for (Attendance attendance : attendances) {
            try {
                attendanceRepository.saveAndFlush(attendance);
                insertedCount++;
            } catch (DataIntegrityViolationException exception) {
                logger.warn(
                    "Duplicate attendance skipped during fallback insert. uid={}, date={}",
                    attendance.getStudent().getUid(),
                    attendance.getDate()
                );
            }
        }
        return insertedCount;
    }
}
