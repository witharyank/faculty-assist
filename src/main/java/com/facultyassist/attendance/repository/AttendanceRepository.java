package com.facultyassist.attendance.repository;

import com.facultyassist.attendance.model.Attendance;
import com.facultyassist.attendance.model.AttendanceReportRow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.time.LocalDate;
import java.util.List;

/**
 * Repository for attendance persistence and reporting queries.
 */
@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {

    /**
     * Checks whether attendance exists for a student on the given date.
     *
     * @param uid  student UID
     * @param date attendance date
     * @return true if record exists
     */
    boolean existsByStudentUidAndDate(int uid, LocalDate date);

    /**
     * Returns UIDs that already have attendance entries for a given date.
     *
     * @param date attendance date
     * @param uids candidate student UIDs
     * @return list of existing UIDs
     */
    @Query("SELECT a.student.uid FROM Attendance a WHERE a.date = :date AND a.student.uid IN :uids")
    List<Integer> findExistingUidsForDate(
        @Param("date") LocalDate date,
        @Param("uids") Collection<Integer> uids
    );

    /**
     * Fetches attendance report rows for all students.
     *
     * @return list of report rows with aggregate attendance numbers
     */
    @Query(
        "SELECT new com.facultyassist.attendance.model.AttendanceReportRow(" +
            "s.uid, " +
            "s.name, " +
            "COALESCE(SUM(CASE WHEN a.status = 'P' THEN 1 ELSE 0 END), 0L), " +
            "COALESCE(SUM(CASE WHEN a.status = 'A' THEN 1 ELSE 0 END), 0L), " +
            "COUNT(a.id)) " +
        "FROM Student s " +
        "LEFT JOIN Attendance a ON a.student = s " +
        "GROUP BY s.uid, s.name " +
        "ORDER BY s.uid"
    )
    List<AttendanceReportRow> fetchAttendanceReport();
}
