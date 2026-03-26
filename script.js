const API_BASE_URL = "http://localhost:8080";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("attendanceFile");
const attendanceDateInput = document.getElementById("attendanceDate");
const uploadButton = document.getElementById("uploadBtn");
const uploadLoader = document.getElementById("uploadLoader");
const uploadMessage = document.getElementById("uploadMessage");

const loadReportButton = document.getElementById("loadReportBtn");
const reportLoader = document.getElementById("reportLoader");
const reportTableBody = document.getElementById("reportTableBody");
const emptyState = document.getElementById("emptyState");
const analyticsPanel = document.getElementById("analyticsPanel");
const totalStudentsValue = document.getElementById("totalStudentsValue");
const avgAttendanceValue = document.getElementById("avgAttendanceValue");
const defaultersValue = document.getElementById("defaultersValue");
const attendanceBarChartCanvas = document.getElementById("attendanceBarChart");
const attendancePieChartCanvas = document.getElementById("attendancePieChart");

const ATTENDANCE_THRESHOLD = 75;
const GOOD_COLOR = "#11845b";
const LOW_COLOR = "#b93737";
const GOOD_COLOR_SOFT = "rgba(17, 132, 91, 0.85)";
const LOW_COLOR_SOFT = "rgba(185, 55, 55, 0.85)";

let attendanceBarChartInstance = null;
let attendancePieChartInstance = null;

/**
 * Displays upload status message.
 *
 * @param {"success" | "error"} type message style type
 * @param {string} text message content
 */
function showUploadMessage(type, text) {
    uploadMessage.textContent = text;
    uploadMessage.classList.remove("hidden", "success", "error");
    uploadMessage.classList.add(type);
}

/**
 * Hides upload status message.
 */
function hideUploadMessage() {
    uploadMessage.textContent = "";
    uploadMessage.classList.add("hidden");
    uploadMessage.classList.remove("success", "error");
}

/**
 * Escapes unsafe HTML characters to prevent injection from API data.
 *
 * @param {string | number | null | undefined} value raw value
 * @returns {string} escaped string
 */
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (match) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#039;"
    }[match]));
}

/**
 * Normalizes attendance percentage for display and charting.
 *
 * @param {number | string | null | undefined} value raw value
 * @returns {number} value between 0 and 100
 */
function normalizePercentage(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
        return 0;
    }
    return Math.min(100, Math.max(0, parsed));
}

/**
 * Returns true when a student is defaulter.
 *
 * @param {Object} item report row
 * @returns {boolean} defaulter flag
 */
function isDefaulter(item) {
    const percentage = normalizePercentage(item.attendancePercentage);
    return percentage < ATTENDANCE_THRESHOLD || item.attendanceStatus === "LOW";
}

/**
 * Parses API error payload safely.
 *
 * @param {Response} response fetch response
 * @returns {Promise<string>} parsed error text
 */
async function getErrorMessage(response) {
    try {
        const payload = await response.json();
        return payload?.message || "Request failed. Please try again.";
    } catch (_error) {
        return "Request failed. Please try again.";
    }
}

/**
 * Validates selected upload file.
 *
 * @returns {File} selected file
 */
function validateSelectedFile() {
    const selectedFile = fileInput.files?.[0];
    if (!selectedFile) {
        throw new Error("Please select an Excel file.");
    }
    if (!selectedFile.name.toLowerCase().endsWith(".xlsx")) {
        throw new Error("Only .xlsx files are allowed.");
    }
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
        throw new Error("File size exceeds 5MB.");
    }
    return selectedFile;
}

/**
 * Renders attendance report rows.
 *
 * @param {Array<Object>} records report records
 */
function renderReportTable(records) {
    reportTableBody.innerHTML = "";

    records.forEach((item) => {
        const row = document.createElement("tr");
        const lowAttendance = isDefaulter(item);

        if (lowAttendance) {
            row.classList.add("low-row");
        }

        const percentage = normalizePercentage(item.attendancePercentage);
        const status = lowAttendance ? "LOW" : "GOOD";

        row.innerHTML = `
            <td>${escapeHtml(item.uid ?? "")}</td>
            <td>
                ${escapeHtml(item.name ?? "")}
                ${lowAttendance ? "<span class=\"defaulter-flag\">Defaulter</span>" : ""}
            </td>
            <td>${escapeHtml(item.presentDays ?? 0)}</td>
            <td>${escapeHtml(item.absentDays ?? 0)}</td>
            <td>${escapeHtml(item.totalDays ?? 0)}</td>
            <td>${percentage.toFixed(2)}%</td>
            <td>
                <span class="status-pill ${status === "GOOD" ? "status-good" : "status-low"}">
                    ${status}
                </span>
            </td>
        `;

        reportTableBody.appendChild(row);
    });
}

/**
 * Resets analytics and destroys chart instances.
 */
function clearAnalytics() {
    totalStudentsValue.textContent = "0";
    avgAttendanceValue.textContent = "0.00%";
    defaultersValue.textContent = "0";
    analyticsPanel.classList.add("hidden");

    if (attendanceBarChartInstance) {
        attendanceBarChartInstance.destroy();
        attendanceBarChartInstance = null;
    }
    if (attendancePieChartInstance) {
        attendancePieChartInstance.destroy();
        attendancePieChartInstance = null;
    }
}

/**
 * Calculates and displays dashboard summary values.
 *
 * @param {Array<Object>} records report rows
 */
function updateSummaryCards(records) {
    const percentages = records.map((item) => normalizePercentage(item.attendancePercentage));
    const totalStudents = records.length;
    const averageAttendance = totalStudents === 0
        ? 0
        : percentages.reduce((sum, value) => sum + value, 0) / totalStudents;
    const defaulters = records.filter((item) => isDefaulter(item)).length;

    totalStudentsValue.textContent = String(totalStudents);
    avgAttendanceValue.textContent = `${averageAttendance.toFixed(2)}%`;
    defaultersValue.textContent = String(defaulters);
}

/**
 * Creates or updates bar chart that shows student attendance percentages.
 *
 * @param {Array<Object>} records report rows
 */
function renderAttendanceBarChart(records) {
    if (typeof Chart === "undefined" || !attendanceBarChartCanvas) {
        return;
    }

    if (attendanceBarChartInstance) {
        attendanceBarChartInstance.destroy();
    }

    const labels = records.map((item) => {
        const name = String(item.name ?? "").trim();
        if (name) {
            return name;
        }
        return `UID ${item.uid ?? ""}`;
    });
    const percentages = records.map((item) => normalizePercentage(item.attendancePercentage));
    const colors = percentages.map((value) => (value >= ATTENDANCE_THRESHOLD ? GOOD_COLOR_SOFT : LOW_COLOR_SOFT));

    attendanceBarChartInstance = new Chart(attendanceBarChartCanvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Attendance %",
                data: percentages,
                backgroundColor: colors,
                borderColor: colors.map((color) => color.replace("0.85", "1")),
                borderWidth: 1,
                borderRadius: 8,
                maxBarThickness: 42
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (context) => `${Number(context.parsed.y).toFixed(2)}%`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: (value) => `${value}%`
                    },
                    grid: {
                        color: "rgba(18, 34, 49, 0.1)"
                    }
                },
                x: {
                    ticks: {
                        autoSkip: true,
                        maxRotation: 0
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

/**
 * Creates or updates pie chart for GOOD vs LOW split.
 *
 * @param {Array<Object>} records report rows
 */
function renderAttendancePieChart(records) {
    if (typeof Chart === "undefined" || !attendancePieChartCanvas) {
        return;
    }

    if (attendancePieChartInstance) {
        attendancePieChartInstance.destroy();
    }

    const defaulters = records.filter((item) => isDefaulter(item)).length;
    const goodStudents = records.length - defaulters;

    attendancePieChartInstance = new Chart(attendancePieChartCanvas, {
        type: "pie",
        data: {
            labels: ["GOOD", "LOW"],
            datasets: [{
                data: [goodStudents, defaulters],
                backgroundColor: [GOOD_COLOR, LOW_COLOR],
                borderColor: ["#ffffff", "#ffffff"],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        boxWidth: 14,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

/**
 * Updates summary cards and charts.
 *
 * @param {Array<Object>} records report rows
 */
function updateAnalytics(records) {
    updateSummaryCards(records);
    renderAttendanceBarChart(records);
    renderAttendancePieChart(records);
    analyticsPanel.classList.remove("hidden");
}

uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideUploadMessage();

    let file;
    try {
        file = validateSelectedFile();
    } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid file selected.";
        showUploadMessage("error", message);
        alert(message);
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    const selectedDate = attendanceDateInput?.value?.trim() || "";
    const uploadUrl = selectedDate
        ? `${API_BASE_URL}/api/attendance/upload?date=${encodeURIComponent(selectedDate)}`
        : `${API_BASE_URL}/api/attendance/upload`;

    uploadButton.disabled = true;
    uploadLoader.classList.remove("hidden");

    try {
        const response = await fetch(uploadUrl, {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            const message = await getErrorMessage(response);
            throw new Error(message);
        }

        const result = await response.json();
        const dateInfo = result.date ? `Date: ${result.date}. ` : "";
        const summaryMessage = `Processed: ${result.processed}, Inserted: ${result.inserted}, Duplicates: ${result.duplicates}, Invalid: ${result.invalid}, Unknown Students: ${result.unknownStudents}.`;
        const backendMessage = result.message ? ` ${result.message}` : "";
        const successMessage = `Upload successful. ${dateInfo}${summaryMessage}${backendMessage}`;
        showUploadMessage("success", successMessage);

        if (result.inserted === 0 && result.duplicates > 0) {
            alert("Attendance already uploaded for this date");
        }

        fileInput.value = "";
    } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        showUploadMessage("error", message);
        alert(`Upload failed: ${message}`);
    } finally {
        uploadButton.disabled = false;
        uploadLoader.classList.add("hidden");
    }
});

loadReportButton.addEventListener("click", async () => {
    emptyState.classList.add("hidden");
    reportTableBody.innerHTML = "";
    clearAnalytics();

    loadReportButton.disabled = true;
    reportLoader.classList.remove("hidden");

    try {
        const response = await fetch(`${API_BASE_URL}/api/attendance/report`);
        if (!response.ok) {
            const message = await getErrorMessage(response);
            throw new Error(message);
        }

        const reportData = await response.json();
        if (!Array.isArray(reportData) || reportData.length === 0) {
            emptyState.textContent = "No attendance data found.";
            emptyState.classList.remove("hidden");
            return;
        }

        renderReportTable(reportData);
        updateAnalytics(reportData);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load report.";
        emptyState.textContent = `Could not load report: ${message}`;
        emptyState.classList.remove("hidden");
        clearAnalytics();
        alert(`Report error: ${message}`);
    } finally {
        loadReportButton.disabled = false;
        reportLoader.classList.add("hidden");
    }
});
