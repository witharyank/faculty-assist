package com.facultyassist.attendance.exception;

/**
 * Exception thrown when uploaded Excel format or contents are invalid.
 */
public class InvalidExcelFormatException extends RuntimeException {

    /**
     * Constructs exception with message.
     *
     * @param message validation error details
     */
    public InvalidExcelFormatException(String message) {
        super(message);
    }

    /**
     * Constructs exception with message and cause.
     *
     * @param message validation error details
     * @param cause   root cause
     */
    public InvalidExcelFormatException(String message, Throwable cause) {
        super(message, cause);
    }
}
