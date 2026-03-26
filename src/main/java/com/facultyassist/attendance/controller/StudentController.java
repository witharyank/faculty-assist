package com.facultyassist.attendance.controller;

import com.facultyassist.attendance.StudentService;
import com.facultyassist.attendance.exception.ApiErrorResponse;
import com.facultyassist.attendance.model.StudentUploadResponse;
import com.facultyassist.attendance.util.FileUploadValidator;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * REST controller for student master upload endpoints.
 */
@RestController
@RequestMapping("/api/students")
@Tag(name = "Student API", description = "Endpoints for student master management")
public class StudentController {
    private static final Logger logger = LoggerFactory.getLogger(StudentController.class);
    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;

    private final StudentService studentService;

    /**
     * Constructs student controller dependencies.
     *
     * @param studentService student upload service
     */
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    /**
     * Uploads student master file and inserts non-duplicate students.
     *
     * @param file uploaded .xlsx file with UID and Name columns
     * @return student upload summary
     * @throws IOException if file parsing fails
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(
        summary = "Upload student master Excel",
        description = "Uploads a .xlsx file with UID and Name columns and registers new students."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student master uploaded successfully"),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid file or data format",
            content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
        )
    })
    public ResponseEntity<StudentUploadResponse> uploadStudents(
        @Parameter(description = "Excel file (.xlsx) with columns UID, Name", required = true)
        @RequestParam("file") MultipartFile file
    ) throws IOException {
        FileUploadValidator.validateXlsxFile(file, MAX_FILE_SIZE_BYTES);
        logger.info("Received student master upload request. file='{}'", file.getOriginalFilename());
        StudentUploadResponse response = studentService.uploadStudents(file);
        logger.info(
            "Student master upload request completed. total={}, inserted={}, duplicates={}",
            response.getTotal(),
            response.getInserted(),
            response.getDuplicates()
        );
        return ResponseEntity.ok(response);
    }
}
