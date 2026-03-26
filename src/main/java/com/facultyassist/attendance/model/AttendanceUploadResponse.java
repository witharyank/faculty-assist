package com.facultyassist.attendance.model;

import java.time.LocalDate;

/**
 * DTO representing summary of attendance upload.
 */
public class AttendanceUploadResponse {
    private final LocalDate date;
    private final int processed;
    private final int inserted;
    private final int duplicates;
    private final int invalid;
    private final int unknownStudents;
    private final String message;

    /**
     * Constructs attendance upload response.
     *
     * @param date            attendance date used for upload
     * @param processed       total non-empty rows processed from Excel
     * @param inserted        number of attendance rows inserted
     * @param duplicates      number of duplicate rows skipped
     * @param invalid         number of invalid rows skipped
     * @param unknownStudents number of rows skipped due to missing student UID
     * @param message         optional upload status message
     */
    public AttendanceUploadResponse(
        LocalDate date,
        int processed,
        int inserted,
        int duplicates,
        int invalid,
        int unknownStudents,
        String message
    ) {
        this.date = date;
        this.processed = processed;
        this.inserted = inserted;
        this.duplicates = duplicates;
        this.invalid = invalid;
        this.unknownStudents = unknownStudents;
        this.message = message;
    }

    /**
     * Returns attendance date used for upload.
     *
     * @return attendance date
     */
    public LocalDate getDate() {
        return date;
    }

    /**
     * Returns processed rows count.
     *
     * @return processed count
     */
    public int getProcessed() {
        return processed;
    }

    /**
     * Returns inserted rows count.
     *
     * @return inserted count
     */
    public int getInserted() {
        return inserted;
    }

    /**
     * Returns duplicates skipped count.
     *
     * @return duplicates count
     */
    public int getDuplicates() {
        return duplicates;
    }

    /**
     * Returns invalid rows skipped count.
     *
     * @return invalid count
     */
    public int getInvalid() {
        return invalid;
    }

    /**
     * Returns unknown student rows skipped count.
     *
     * @return unknown students count
     */
    public int getUnknownStudents() {
        return unknownStudents;
    }

    /**
     * Returns contextual upload message.
     *
     * @return message
     */
    public String getMessage() {
        return message;
    }
}
