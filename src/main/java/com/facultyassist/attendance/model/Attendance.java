package com.facultyassist.attendance.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.LocalDate;
import java.util.Locale;

/**
 * JPA entity representing one attendance record.
 */
@Entity
@Table(
    name = "attendance",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_attendance_uid_date", columnNames = {"uid", "date"})
    }
)
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uid", nullable = false, foreignKey = @ForeignKey(name = "fk_attendance_student"))
    private Student student;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(nullable = false, length = 1)
    private String status;

    /**
     * Default constructor.
     */
    public Attendance() {
    }

    /**
     * Constructs an attendance model.
     *
     * @param id     attendance primary key
     * @param student student entity
     * @param date   attendance date
     * @param status attendance status ("P"/"A")
     */
    public Attendance(int id, Student student, LocalDate date, String status) {
        this.id = id;
        this.student = student;
        this.date = date;
        setStatus(status);
    }

    /**
     * Returns record id.
     *
     * @return attendance id
     */
    public int getId() {
        return id;
    }

    /**
     * Sets record id.
     *
     * @param id attendance id
     */
    public void setId(int id) {
        this.id = id;
    }

    /**
     * Returns student entity.
     *
     * @return student
     */
    public Student getStudent() {
        return student;
    }

    /**
     * Sets student entity.
     *
     * @param student student entity
     */
    public void setStudent(Student student) {
        this.student = student;
    }

    /**
     * Returns attendance date.
     *
     * @return date
     */
    public LocalDate getDate() {
        return date;
    }

    /**
     * Sets attendance date.
     *
     * @param date date value
     */
    public void setDate(LocalDate date) {
        this.date = date;
    }

    /**
     * Returns attendance status.
     *
     * @return "P" or "A"
     */
    public String getStatus() {
        return status;
    }

    /**
     * Sets attendance status.
     *
     * @param status "P" or "A"
     */
    public void setStatus(String status) {
        if (status == null) {
            throw new IllegalArgumentException("Attendance status cannot be null.");
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        if (!"P".equals(normalized) && !"A".equals(normalized)) {
            throw new IllegalArgumentException("Attendance status must be 'P' or 'A'.");
        }
        this.status = normalized;
    }

    @Override
    public String toString() {
        return "Attendance{" +
            "id=" + id +
            ", studentUid=" + (student == null ? null : student.getUid()) +
            ", date=" + date +
            ", status='" + status + '\'' +
            '}';
    }
}
