package com.facultyassist.attendance.model;

/**
 * DTO representing report data for one student.
 */
public class AttendanceReportRow {
    private final int uid;
    private final String name;
    private final long presentDays;
    private final long absentDays;
    private final long totalDays;

    /**
     * Constructs report row from aggregated values.
     *
     * @param uid         student UID
     * @param name        student name
     * @param presentDays number of present records
     * @param absentDays  number of absent records
     * @param totalDays   total attendance records
     */
    public AttendanceReportRow(int uid, String name, long presentDays, long absentDays, long totalDays) {
        this.uid = uid;
        this.name = name;
        this.presentDays = presentDays;
        this.absentDays = absentDays;
        this.totalDays = totalDays;
    }

    /**
     * Returns student UID.
     *
     * @return UID
     */
    public int getUid() {
        return uid;
    }

    /**
     * Returns student name.
     *
     * @return name
     */
    public String getName() {
        return name;
    }

    /**
     * Returns number of present days.
     *
     * @return present days
     */
    public long getPresentDays() {
        return presentDays;
    }

    /**
     * Returns number of absent days.
     *
     * @return absent days
     */
    public long getAbsentDays() {
        return absentDays;
    }

    /**
     * Returns number of total marked attendance days.
     *
     * @return total days
     */
    public long getTotalDays() {
        return totalDays;
    }

    /**
     * Calculates attendance percentage.
     *
     * @return present/total * 100
     */
    public double getAttendancePercentage() {
        if (totalDays == 0) {
            return 0.0;
        }
        return (presentDays * 100.0) / totalDays;
    }

    /**
     * Returns attendance health status based on percentage.
     *
     * @return "GOOD" when percentage >= 75, otherwise "LOW"
     */
    public String getAttendanceStatus() {
        return getAttendancePercentage() >= 75.0 ? "GOOD" : "LOW";
    }
}
