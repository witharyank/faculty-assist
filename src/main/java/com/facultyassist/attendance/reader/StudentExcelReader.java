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
 * Parses student master Excel files with columns: UID, Name.
 */
@Component
public class StudentExcelReader {
    private static final Logger logger = LoggerFactory.getLogger(StudentExcelReader.class);

    private static final int UID_COLUMN = 0;
    private static final int NAME_COLUMN = 1;

    private final DataFormatter dataFormatter = new DataFormatter();

    /**
     * Reads student master rows from uploaded .xlsx file.
     *
     * @param file uploaded Excel file
     * @return parsed student rows
     * @throws IOException if file I/O fails
     */
    public List<StudentRow> readStudentMasterFile(MultipartFile file) throws IOException {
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

        logger.info("Reading student master Excel file: {}", filename);
        List<StudentRow> parsedRows = new ArrayList<>();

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

                int uid = parseUid(row.getCell(UID_COLUMN), rowIndex);
                String name = parseName(row.getCell(NAME_COLUMN), rowIndex);
                parsedRows.add(new StudentRow(uid, name));
            }
        } catch (InvalidExcelFormatException exception) {
            throw exception;
        } catch (IOException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new InvalidExcelFormatException("Unable to parse Excel file. Ensure it is valid .xlsx format.", exception);
        }

        logger.info("Student master parsing completed. Valid rows parsed: {}", parsedRows.size());
        return parsedRows;
    }

    /**
     * Validates expected header row.
     *
     * @param headerRow header row
     */
    private void validateHeader(Row headerRow) {
        if (headerRow == null) {
            throw new InvalidExcelFormatException("Header row is missing.");
        }

        String uidHeader = getCellStringValue(headerRow.getCell(UID_COLUMN));
        String nameHeader = getCellStringValue(headerRow.getCell(NAME_COLUMN));

        if (!"UID".equalsIgnoreCase(uidHeader) || !"Name".equalsIgnoreCase(nameHeader)) {
            throw new InvalidExcelFormatException("Invalid header. Expected: UID, Name");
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
     * Parses student name.
     *
     * @param cell name cell
     * @param rowIndex row index for error message
     * @return trimmed name
     */
    private String parseName(Cell cell, int rowIndex) {
        String name = getCellStringValue(cell).trim();
        if (name.isBlank()) {
            throw new InvalidExcelFormatException("Name is empty at row " + (rowIndex + 1));
        }
        return name;
    }

    /**
     * Checks if row is empty for relevant columns.
     *
     * @param row sheet row
     * @return true if empty
     */
    private boolean isRowEmpty(Row row) {
        for (int column = UID_COLUMN; column <= NAME_COLUMN; column++) {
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
     * Parsed student master row.
     */
    public static class StudentRow {
        private final int uid;
        private final String name;

        /**
         * Constructs parsed student row.
         *
         * @param uid student UID
         * @param name student name
         */
        public StudentRow(int uid, String name) {
            this.uid = uid;
            this.name = name;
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
         * Returns name.
         *
         * @return name
         */
        public String getName() {
            return name;
        }
    }
}
