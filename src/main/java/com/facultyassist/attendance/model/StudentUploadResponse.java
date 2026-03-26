package com.facultyassist.attendance.model;

/**
 * DTO representing summary of student master upload.
 */
public class StudentUploadResponse {
    private final int total;
    private final int inserted;
    private final int duplicates;

    /**
     * Constructs student upload response.
     *
     * @param total      total rows processed from Excel
     * @param inserted   number of students inserted
     * @param duplicates number of duplicates skipped
     */
    public StudentUploadResponse(int total, int inserted, int duplicates) {
        this.total = total;
        this.inserted = inserted;
        this.duplicates = duplicates;
    }

    /**
     * Returns total rows processed.
     *
     * @return total count
     */
    public int getTotal() {
        return total;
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
     * Returns duplicate rows count.
     *
     * @return duplicate count
     */
    public int getDuplicates() {
        return duplicates;
    }
}
