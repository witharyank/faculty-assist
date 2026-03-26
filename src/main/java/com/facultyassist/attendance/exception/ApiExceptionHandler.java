package com.facultyassist.attendance.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * Centralized API exception handling.
 */
@RestControllerAdvice
public class ApiExceptionHandler {
    private static final Logger logger = LoggerFactory.getLogger(ApiExceptionHandler.class);

    /**
     * Handles invalid Excel format/content issues.
     *
     * @param exception raised exception
     * @return error payload with HTTP 400
     */
    @ExceptionHandler(InvalidExcelFormatException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidExcelFormat(InvalidExcelFormatException exception) {
        logger.warn("Invalid Excel upload: {}", exception.getMessage());
        return buildErrorResponse(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    /**
     * Handles validation and argument binding errors.
     *
     * @param exception raised exception
     * @return error payload with HTTP 400
     */
    @ExceptionHandler({IllegalArgumentException.class, MethodArgumentNotValidException.class})
    public ResponseEntity<ApiErrorResponse> handleBadRequest(Exception exception) {
        logger.warn("Bad request: {}", exception.getMessage());
        return buildErrorResponse(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    /**
     * Handles maximum upload size violations.
     *
     * @param exception raised exception
     * @return error payload with HTTP 400
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiErrorResponse> handleMaxUploadSize(MaxUploadSizeExceededException exception) {
        logger.warn("File size limit exceeded: {}", exception.getMessage());
        return buildErrorResponse(HttpStatus.BAD_REQUEST, "File size exceeds allowed limit (5MB).");
    }

    /**
     * Handles integrity errors such as duplicate unique-key records.
     *
     * @param exception raised exception
     * @return error payload with HTTP 400
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrityViolation(DataIntegrityViolationException exception) {
        logger.warn("Data integrity violation: {}", exception.getMessage());
        return buildErrorResponse(HttpStatus.BAD_REQUEST, "Duplicate or invalid data violates database constraints.");
    }

    /**
     * Handles I/O errors during file parsing.
     *
     * @param exception raised exception
     * @return error payload with HTTP 400
     */
    @ExceptionHandler(IOException.class)
    public ResponseEntity<ApiErrorResponse> handleIOException(IOException exception) {
        logger.error("I/O error while processing request.", exception);
        return buildErrorResponse(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    /**
     * Handles unexpected server-side errors.
     *
     * @param exception raised exception
     * @return error payload with HTTP 500
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleGenericException(Exception exception) {
        logger.error("Unhandled server error.", exception);
        return buildErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error.");
    }

    /**
     * Builds a consistent error body.
     *
     * @param status  HTTP status
     * @param message error message
     * @return response entity with payload
     */
    private ResponseEntity<ApiErrorResponse> buildErrorResponse(HttpStatus status, String message) {
        ApiErrorResponse body = new ApiErrorResponse(message, status.value(), LocalDateTime.now());
        return ResponseEntity.status(status).body(body);
    }
}
