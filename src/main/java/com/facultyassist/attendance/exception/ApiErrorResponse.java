package com.facultyassist.attendance.exception;

import java.time.LocalDateTime;

/**
 * Standardized API error response payload.
 */
public class ApiErrorResponse {
    private final String message;
    private final int status;
    private final LocalDateTime timestamp;

    /**
     * Constructs API error response payload.
     *
     * @param message   human-readable message
     * @param status    HTTP status code
     * @param timestamp server error timestamp
     */
    public ApiErrorResponse(String message, int status, LocalDateTime timestamp) {
        this.message = message;
        this.status = status;
        this.timestamp = timestamp;
    }

    /**
     * Returns error message.
     *
     * @return message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Returns HTTP status code.
     *
     * @return status code
     */
    public int getStatus() {
        return status;
    }

    /**
     * Returns timestamp when error occurred.
     *
     * @return timestamp
     */
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
}
