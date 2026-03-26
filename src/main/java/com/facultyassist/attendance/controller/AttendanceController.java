package com.facultyassist.attendance.controller;

import com.facultyassist.attendance.AttendanceService;
import com.facultyassist.attendance.exception.ApiErrorResponse;
import com.facultyassist.attendance.model.AttendanceUploadResponse;
import com.facultyassist.attendance.model.AttendanceReportRow;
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
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

/**
 * REST controller for attendance upload and report endpoints.
 */
@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:63342", allowCredentials = "true")
@Tag(name = "Attendance API", description = "Endpoints for attendance upload and report generation")
public class AttendanceController {
    private static final Logger logger = LoggerFactory.getLogger(AttendanceController.class);
    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;

    private final AttendanceService attendanceService;

    /**
     * Constructs controller with required service dependency.
     *
     * @param attendanceService attendance business service
     */
    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    /**
     * Uploads attendance Excel file and persists attendance for the selected date.
     *
     * @param file uploaded .xlsx file
     * @param date optional attendance date in yyyy-MM-dd; defaults to today
     * @return summary of upload operation
     * @throws IOException if file processing fails
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(
        summary = "Upload attendance Excel",
        description = "Uploads a .xlsx attendance file and saves attendance for a specific date."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Attendance uploaded successfully"),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid file or data format",
            content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
        )
    })
    public ResponseEntity<AttendanceUploadResponse> uploadAttendance(
        @Parameter(description = "Excel file (.xlsx) with columns UID, Attendance", required = true)
        @RequestParam("file") MultipartFile file,
        @Parameter(description = "Attendance date in format yyyy-MM-dd. Defaults to today.")
        @RequestParam(value = "date", required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateParam
    ) throws IOException {
        FileUploadValidator.validateXlsxFile(file, MAX_FILE_SIZE_BYTES);

        LocalDate attendanceDate = dateParam != null ? dateParam : LocalDate.now();
        logger.info("Received attendance upload request. file='{}', date={}", file.getOriginalFilename(), attendanceDate);
        AttendanceUploadResponse response = attendanceService.processExcelFile(file, attendanceDate);
        logger.info(
            "Attendance upload request completed. processed={}, inserted={}, duplicates={}, invalid={}, unknownStudents={}",
            response.getProcessed(),
            response.getInserted(),
            response.getDuplicates(),
            response.getInvalid(),
            response.getUnknownStudents()
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Returns attendance percentage report for all students.
     *
     * @return list of attendance report rows
     */
    @GetMapping("/report")
    @Operation(
        summary = "Get attendance report",
        description = "Returns attendance summary for each student with percentage and status."
    )
    @ApiResponse(responseCode = "200", description = "Attendance report generated")
    public ResponseEntity<List<AttendanceReportRow>> getAttendanceReport() {
        logger.info("Generating attendance report.");
        return ResponseEntity.ok(attendanceService.getAttendanceReport());
    }
}
