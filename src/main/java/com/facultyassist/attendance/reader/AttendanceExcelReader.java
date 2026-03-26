package com.facultyassist.attendance.reader;

import com.facultyassist.attendance.exception.InvalidExcelFormatException;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Parses attendance Excel files with columns: UID, Attendance.
 */
@Component
public class AttendanceExcelReader {
    private static final Logger logger = LoggerFactory.getLogger(AttendanceExcelReader.class);

    private static final int UID_COLUMN = 0;
    private static final int STATUS_COLUMN = 1;

    private final DataFormatter dataFormatter = new DataFormatter();

    /**
     * Reads attendance rows and tracks invalid rows while continuing processing.
     *
     * @param file uploaded Excel file
     * @return parse result with valid rows and invalid count
     * @throws IOException if file I/O fails
     */
    public AttendanceParseResult readAttendanceFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new InvalidExcelFormatException("Uploaded file is empty.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || filename.isBlank()) {
            throw new InvalidExcelFormatException("File name is missing.");
        }
        if (!filename.toLowerCase(Locale.ROOT).endsWith(".xlsx")) {
            throw new InvalidExcelFormatException("Only .xlsx files are supported.");
        }

        logger.info("Reading attendance Excel file: {}", filename);
        List<AttendanceRow> validRows = new ArrayList<>();
        int processedRows = 0;
        int invalidRows = 0;

        try (InputStream inputStream = file.getInputStream();
             Workbook workbook = new XSSFWorkbook(inputStream)) {
            if (workbook.getNumberOfSheets() == 0) {
                throw new InvalidExcelFormatException("Excel file does not contain any sheet.");
            }

            Sheet sheet = workbook.getSheetAt(0);
            validateHeader(sheet.getRow(0));

            for (int rowIndex = 1; rowIndex <= sheet.getLastRowNum(); rowIndex++) {
                Row row = sheet.getRow(rowIndex);
                if (row == null || isRowEmpty(row)) {
                    continue;
                }

                processedRows++;
                try {
                    int uid = parseUid(row.getCell(UID_COLUMN), rowIndex);
                    String status = parseStatus(row.getCell(STATUS_COLUMN), rowIndex);
                    validRows.add(new AttendanceRow(uid, status));
                } catch (InvalidExcelFormatException exception) {
                    invalidRows++;
                    logger.warn("Invalid attendance row {} skipped: {}", rowIndex + 1, exception.getMessage());
                }
            }
        } catch (InvalidExcelFormatException exception) {
            throw exception;
        } catch (IOException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new InvalidExcelFormatException("Unable to parse Excel file. Ensure it is valid .xlsx format.", exception);
        }

        logger.info(
            "Attendance parsing completed. processed={}, valid={}, invalid={}",
            processedRows,
            validRows.size(),
            invalidRows
        );
        return new AttendanceParseResult(validRows, processedRows, invalidRows);
    }

    /**
     * Validates expected attendance header.
     *
     * @param headerRow header row
     */
    private void validateHeader(Row headerRow) {
        if (headerRow == null) {
            throw new InvalidExcelFormatException("Header row is missing.");
        }

        String uidHeader = getCellStringValue(headerRow.getCell(UID_COLUMN));
        String attendanceHeader = getCellStringValue(headerRow.getCell(STATUS_COLUMN));

        if (!"UID".equalsIgnoreCase(uidHeader) || !"Attendance".equalsIgnoreCase(attendanceHeader)) {
            throw new InvalidExcelFormatException("Invalid header. Expected: UID, Attendance");
        }
    }

    /**
     * Parses numeric UID.
     *
     * @param cell UID cell
     * @param rowIndex row index for error message
     * @return numeric UID
     */
    private int parseUid(Cell cell, int rowIndex) {
        String value = getCellStringValue(cell);
        if (value.isBlank()) {
            throw new InvalidExcelFormatException("UID is empty at row " + (rowIndex + 1));
        }

        String sanitized = value.endsWith(".0") ? value.substring(0, value.length() - 2) : value;
        try {
            return Integer.parseInt(sanitized);
        } catch (NumberFormatException exception) {
            throw new InvalidExcelFormatException("UID must be numeric at row " + (rowIndex + 1));
        }
    }

    /**
     * Parses attendance status.
     *
     * @param cell status cell
     * @param rowIndex row index for error message
     * @return normalized status
     */
    private String parseStatus(Cell cell, int rowIndex) {
        String value = getCellStringValue(cell).trim().toUpperCase(Locale.ROOT);
        if (!"P".equals(value) && !"A".equals(value)) {
            throw new InvalidExcelFormatException("Attendance value must be P or A at row " + (rowIndex + 1));
        }
        return value;
    }

    /**
     * Checks if row is empty for relevant columns.
     *
     * @param row sheet row
     * @return true if empty
     */
    private boolean isRowEmpty(Row row) {
        for (int column = UID_COLUMN; column <= STATUS_COLUMN; column++) {
            if (!getCellStringValue(row.getCell(column)).isBlank()) {
                return false;
            }
        }
        return true;
    }

    /**
     * Converts cell to trimmed string.
     *
     * @param cell spreadsheet cell
     * @return trimmed value or empty string
     */
    private String getCellStringValue(Cell cell) {
        return cell == null ? "" : dataFormatter.formatCellValue(cell).trim();
    }

    /**
     * Parsed attendance row.
     */
    public static class AttendanceRow {
        private final int uid;
        private final String status;

        /**
         * Constructs parsed attendance row.
         *
         * @param uid student UID
         * @param status attendance status
         */
        public AttendanceRow(int uid, String status) {
            this.uid = uid;
            this.status = status;
        }

        /**
         * Returns UID.
         *
         * @return UID
         */
        public int getUid() {
            return uid;
        }

        /**
         * Returns status.
         *
         * @return status
         */
        public String getStatus() {
            return status;
        }
    }

    /**
     * Attendance parser result wrapper.
     */
    public static class AttendanceParseResult {
        private final List<AttendanceRow> validRows;
        private final int processedRows;
        private final int invalidRows;

        /**
         * Constructs parser result.
         *
         * @param validRows valid parsed rows
         * @param processedRows processed non-empty rows
         * @param invalidRows invalid rows skipped
         */
        public AttendanceParseResult(List<AttendanceRow> validRows, int processedRows, int invalidRows) {
            this.validRows = validRows;
            this.processedRows = processedRows;
            this.invalidRows = invalidRows;
        }

        /**
         * Returns valid rows.
         *
         * @return valid rows
         */
        public List<AttendanceRow> getValidRows() {
            return validRows;
        }

        /**
         * Returns processed rows count.
         *
         * @return processed count
         */
        public int getProcessedRows() {
            return processedRows;
        }

        /**
         * Returns invalid rows count.
         *
         * @return invalid count
         */
        public int getInvalidRows() {
            return invalidRows;
        }
    }
}
