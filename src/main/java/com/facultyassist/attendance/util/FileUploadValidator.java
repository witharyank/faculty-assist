package com.facultyassist.attendance.util;

import com.facultyassist.attendance.exception.InvalidExcelFormatException;
import org.springframework.web.multipart.MultipartFile;

import java.util.Locale;

/**
 * Utility class for validating uploaded Excel files.
 */
public final class FileUploadValidator {

    /**
     * Private constructor to prevent utility class instantiation.
     */
    private FileUploadValidator() {
    }

    /**
     * Validates that uploaded file is non-empty, .xlsx, and within max size.
     *
     * @param file            multipart file
     * @param maxSizeInBytes  maximum allowed file size
     * @throws InvalidExcelFormatException when validation fails
     */
    public static void validateXlsxFile(MultipartFile file, long maxSizeInBytes) {
        if (file == null || file.isEmpty()) {
            throw new InvalidExcelFormatException("Uploaded file is empty.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || filename.isBlank()) {
            throw new InvalidExcelFormatException("File name is missing.");
        }
        if (!filename.toLowerCase(Locale.ROOT).endsWith(".xlsx")) {
            throw new InvalidExcelFormatException("Only .xlsx files are allowed.");
        }
        if (file.getSize() > maxSizeInBytes) {
            throw new InvalidExcelFormatException("File size exceeds 5MB limit.");
        }
    }
}
