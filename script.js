const API_BASE_URL = "http://localhost:8080";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const THEME_STORAGE_KEY = "faculty_assist_theme";
const AUTO_REFRESH_MS = 60 * 1000;
const UPLOAD_HISTORY_KEY = "faculty_assist_upload_history";
const PRESETS_STORAGE_KEY = "faculty_assist_filter_presets";

const ATTENDANCE_THRESHOLD = 75;
const GOOD_COLOR = "#0e8e61";
const LOW_COLOR = "#cb3d3d";
const GOOD_COLOR_SOFT = "rgba(14, 142, 97, 0.85)";
const LOW_COLOR_SOFT = "rgba(203, 61, 61, 0.85)";

const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("attendanceFile");
const attendanceDateInput = document.getElementById("attendanceDate");
const uploadButton = document.getElementById("uploadBtn");
const uploadLoader = document.getElementById("uploadLoader");
const uploadMessage = document.getElementById("uploadMessage");
const selectedFileMeta = document.getElementById("selectedFileMeta");
const uploadHistoryList = document.getElementById("uploadHistoryList");

const loadReportButton = document.getElementById("loadReportBtn");
const reportLoader = document.getElementById("reportLoader");
const reportTableBody = document.getElementById("reportTableBody");
const emptyState = document.getElementById("emptyState");
const analyticsPanel = document.getElementById("analyticsPanel");
const tableControls = document.getElementById("tableControls");
const paginationControls = document.getElementById("paginationControls");
const reportUpdatedAt = document.getElementById("reportUpdatedAt");
const backendHealthText = document.getElementById("backendHealthText");
const totalStudentsValue = document.getElementById("totalStudentsValue");
const avgAttendanceValue = document.getElementById("avgAttendanceValue");
const defaultersValue = document.getElementById("defaultersValue");
const topPerformerValue = document.getElementById("topPerformerValue");
const lowestPerformerValue = document.getElementById("lowestPerformerValue");
const goodRateValue = document.getElementById("goodRateValue");
const medianAttendanceValue = document.getElementById("medianAttendanceValue");
const attendanceBarChartCanvas = document.getElementById("attendanceBarChart");
const attendancePieChartCanvas = document.getElementById("attendancePieChart");
const pageInfo = document.getElementById("pageInfo");

const themeToggleButton = document.getElementById("themeToggleBtn");
const apiStatusBadge = document.getElementById("apiStatusBadge");
const apiStatusText = document.getElementById("apiStatusText");
const toastContainer = document.getElementById("toastContainer");

const autoRefreshToggle = document.getElementById("autoRefreshToggle");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const minAttendanceFilter = document.getElementById("minAttendanceFilter");
const minAttendanceValue = document.getElementById("minAttendanceValue");
const sortField = document.getElementById("sortField");
const sortDirection = document.getElementById("sortDirection");
const rowsPerPage = document.getElementById("rowsPerPage");
const resetFiltersButton = document.getElementById("resetFiltersBtn");
const exportCsvButton = document.getElementById("exportCsvBtn");
const exportJsonButton = document.getElementById("exportJsonBtn");
const copySummaryButton = document.getElementById("copySummaryBtn");
const printReportButton = document.getElementById("printReportBtn");
const prevPageButton = document.getElementById("prevPageBtn");
const nextPageButton = document.getElementById("nextPageBtn");
const presetNameInput = document.getElementById("presetNameInput");
const presetSelect = document.getElementById("presetSelect");
const savePresetButton = document.getElementById("savePresetBtn");
const applyPresetButton = document.getElementById("applyPresetBtn");
const deletePresetButton = document.getElementById("deletePresetBtn");
const columnToggleInputs = Array.from(document.querySelectorAll("[data-column-toggle]"));

const state = {
    raw: [],
    filtered: [],
    page: 1,
    pageSize: 10,
    filters: { search: "", status: "ALL", min: 0 },
    sort: { field: "attendancePercentage", dir: "desc" },
    loading: false,
    autoTimer: null,
    presets: {},
    uploadHistory: [],
    columnVisibility: {
        uid: true,
        name: true,
        presentDays: true,
        absentDays: true,
        totalDays: true,
        attendancePercentage: true,
        status: true
    }
};

let barChart = null;
let pieChart = null;

function showUploadMessage(type, text) {
    uploadMessage.textContent = text;
    uploadMessage.classList.remove("hidden", "success", "error");
    uploadMessage.classList.add(type);
}

function hideUploadMessage() {
    uploadMessage.textContent = "";
    uploadMessage.classList.add("hidden");
    uploadMessage.classList.remove("success", "error");
}

function showToast(type, message) {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(6px)";
        setTimeout(() => toast.remove(), 220);
    }, 3000);
}

function setApiStatus(status, text) {
    if (apiStatusBadge) {
        apiStatusBadge.classList.remove("pending", "online", "offline");
        apiStatusBadge.classList.add(status);
    }
    if (apiStatusText) apiStatusText.textContent = text;
    if (backendHealthText) backendHealthText.textContent = text;
}

function formatNow() {
    return new Date().toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

async function checkBackendConnection(silent = true) {
    setApiStatus("pending", "Checking API...");
    try {
        const response = await fetch(`${API_BASE_URL}/api/attendance/report`, { method: "GET" });
        if (!response.ok) throw new Error();
        setApiStatus("online", "API Connected");
    } catch (_err) {
        setApiStatus("offline", "API Unreachable");
        if (!silent) showToast("error", "Backend is not reachable.");
    }
}

function initializeTheme() {
    const theme = localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    document.body.setAttribute("data-theme", theme);
    if (themeToggleButton) themeToggleButton.textContent = theme === "dark" ? "Switch to Light" : "Switch to Dark";
}

function toggleTheme() {
    const current = document.body.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    if (themeToggleButton) themeToggleButton.textContent = next === "dark" ? "Switch to Light" : "Switch to Dark";
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[char]));
}

function normalizePercentage(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return 0;
    return Math.min(100, Math.max(0, parsed));
}

function isDefaulter(item) {
    return normalizePercentage(item.attendancePercentage) < ATTENDANCE_THRESHOLD || String(item.attendanceStatus).toUpperCase() === "LOW";
}

async function getErrorMessage(response) {
    try {
        const payload = await response.clone().json();
        return payload?.message || "Request failed.";
    } catch (_err) {
        return "Request failed.";
    }
}

function getMedian(values) {
    if (!values.length) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2;
    }
    return sorted[middle];
}

function formatHistoryTimestamp(value) {
    try {
        return new Date(value).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    } catch (_err) {
        return String(value ?? "");
    }
}

function loadUploadHistoryFromStorage() {
    try {
        const raw = localStorage.getItem(UPLOAD_HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        state.uploadHistory = Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
        state.uploadHistory = [];
    }
}

function saveUploadHistoryToStorage() {
    localStorage.setItem(UPLOAD_HISTORY_KEY, JSON.stringify(state.uploadHistory));
}

function renderUploadHistory() {
    if (!uploadHistoryList) return;
    uploadHistoryList.innerHTML = "";

    if (!state.uploadHistory.length) {
        const empty = document.createElement("li");
        empty.className = "history-empty";
        empty.textContent = "No uploads yet.";
        uploadHistoryList.appendChild(empty);
        return;
    }

    state.uploadHistory.forEach((item) => {
        const li = document.createElement("li");
        li.className = "history-item";
        li.innerHTML = `
            <strong>${escapeHtml(item.fileName ?? "Unknown File")}</strong>
            <span>${escapeHtml(item.dateLabel ?? "No date")} - ${escapeHtml(item.summary ?? "Uploaded")}</span>
            <span>${escapeHtml(formatHistoryTimestamp(item.timestamp))}</span>
        `;
        uploadHistoryList.appendChild(li);
    });
}

function recordUploadHistory(fileName, result, dateLabel) {
    const historyItem = {
        fileName: fileName || "Unknown File",
        dateLabel: dateLabel || "Today",
        summary: `Inserted ${result.inserted ?? 0}, Duplicates ${result.duplicates ?? 0}`,
        timestamp: new Date().toISOString()
    };

    state.uploadHistory.unshift(historyItem);
    state.uploadHistory = state.uploadHistory.slice(0, 8);
    saveUploadHistoryToStorage();
    renderUploadHistory();
}

function loadPresetsFromStorage() {
    try {
        const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        state.presets = parsed && typeof parsed === "object" ? parsed : {};
    } catch (_err) {
        state.presets = {};
    }
}

function savePresetsToStorage() {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(state.presets));
}

function renderPresetOptions() {
    if (!presetSelect) return;
    const names = Object.keys(state.presets).sort((a, b) => a.localeCompare(b));
    presetSelect.innerHTML = "<option value=\"\">Select preset</option>";
    names.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        presetSelect.appendChild(option);
    });
}

function applyColumnVisibility() {
    Object.entries(state.columnVisibility).forEach(([columnKey, isVisible]) => {
        const cells = document.querySelectorAll(`.col-${columnKey}`);
        cells.forEach((cell) => {
            cell.style.display = isVisible ? "" : "none";
        });
    });
}

function syncColumnToggleInputs() {
    columnToggleInputs.forEach((input) => {
        const column = input.dataset.columnToggle;
        input.checked = state.columnVisibility[column] !== false;
    });
}

function getCurrentPresetPayload() {
    return {
        filters: { ...state.filters },
        sort: { ...state.sort },
        pageSize: state.pageSize,
        columnVisibility: { ...state.columnVisibility }
    };
}

function applyPresetPayload(payload) {
    if (!payload || typeof payload !== "object") return;

    state.filters = {
        search: String(payload.filters?.search ?? ""),
        status: String(payload.filters?.status ?? "ALL"),
        min: Number(payload.filters?.min ?? 0)
    };
    state.sort = {
        field: String(payload.sort?.field ?? "attendancePercentage"),
        dir: String(payload.sort?.dir ?? "desc")
    };
    state.pageSize = Number(payload.pageSize ?? 10) || 10;
    state.columnVisibility = {
        ...state.columnVisibility,
        ...(payload.columnVisibility || {})
    };
    state.page = 1;

    searchInput.value = state.filters.search;
    statusFilter.value = state.filters.status;
    minAttendanceFilter.value = String(state.filters.min);
    minAttendanceValue.textContent = `${state.filters.min}%`;
    sortField.value = state.sort.field;
    sortDirection.value = state.sort.dir;
    rowsPerPage.value = String(state.pageSize);
    syncColumnToggleInputs();

    refreshTableAndAnalyticsFromState();
    applyColumnVisibility();
}

function saveCurrentPreset() {
    const name = (presetNameInput?.value || "").trim();
    if (!name) {
        showToast("warn", "Enter a preset name first.");
        return;
    }

    state.presets[name] = getCurrentPresetPayload();
    savePresetsToStorage();
    renderPresetOptions();
    presetSelect.value = name;
    showToast("success", "Preset saved.");
}

function applySelectedPreset() {
    const name = presetSelect?.value || "";
    if (!name || !state.presets[name]) {
        showToast("warn", "Select a valid preset.");
        return;
    }

    applyPresetPayload(state.presets[name]);
    showToast("success", `Preset "${name}" applied.`);
}

function deleteSelectedPreset() {
    const name = presetSelect?.value || "";
    if (!name || !state.presets[name]) {
        showToast("warn", "Select a preset to delete.");
        return;
    }

    delete state.presets[name];
    savePresetsToStorage();
    renderPresetOptions();
    showToast("success", `Preset "${name}" deleted.`);
}

function exportFilteredJson() {
    if (!state.filtered.length) {
        showToast("warn", "No data available for JSON export.");
        return;
    }

    const payload = {
        generatedAt: new Date().toISOString(),
        totalRecords: state.filtered.length,
        filters: state.filters,
        sort: state.sort,
        records: state.filtered
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "JSON exported successfully.");
}

async function copyFilteredSummary() {
    if (!state.filtered.length) {
        showToast("warn", "No data available to copy.");
        return;
    }

    const total = state.filtered.length;
    const defaulters = state.filtered.filter((item) => isDefaulter(item)).length;
    const avg = state.filtered.reduce((sum, item) => sum + normalizePercentage(item.attendancePercentage), 0) / total;
    const top = [...state.filtered].sort((a, b) => normalizePercentage(b.attendancePercentage) - normalizePercentage(a.attendancePercentage))[0];

    const summaryText = [
        "Faculty Assist Attendance Summary",
        `Total Students: ${total}`,
        `Average Attendance: ${avg.toFixed(2)}%`,
        `Defaulters: ${defaulters}`,
        `Top Performer: ${top?.name ?? top?.uid ?? "-"}`,
        `Generated At: ${new Date().toLocaleString()}`
    ].join("\n");

    try {
        await navigator.clipboard.writeText(summaryText);
        showToast("success", "Summary copied to clipboard.");
    } catch (_err) {
        showToast("error", "Clipboard access not available.");
    }
}

function updateSelectedFileMeta() {
    if (!selectedFileMeta) return;
    const selectedFile = fileInput.files?.[0];
    if (!selectedFile) {
        selectedFileMeta.textContent = "No file selected.";
        return;
    }
    selectedFileMeta.textContent = `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)`;
}

function validateSelectedFile() {
    const selectedFile = fileInput.files?.[0];
    if (!selectedFile) throw new Error("Please select an Excel file.");
    if (!selectedFile.name.toLowerCase().endsWith(".xlsx")) throw new Error("Only .xlsx files are allowed.");
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) throw new Error("File size exceeds 5MB.");
    return selectedFile;
}

function sortRecords(records) {
    const { field, dir } = state.sort;
    const m = dir === "asc" ? 1 : -1;
    return [...records].sort((a, b) => {
        if (field === "name") return String(a.name ?? "").localeCompare(String(b.name ?? "")) * m;
        const av = field === "attendancePercentage" ? normalizePercentage(a.attendancePercentage) : Number(a[field] ?? 0);
        const bv = field === "attendancePercentage" ? normalizePercentage(b.attendancePercentage) : Number(b[field] ?? 0);
        return (av - bv) * m;
    });
}

function applyFilters(records) {
    const s = state.filters.search.trim().toLowerCase();
    const filtered = records.filter((item) => {
        const bySearch = !s || String(item.uid ?? "").toLowerCase().includes(s) || String(item.name ?? "").toLowerCase().includes(s);
        const byStatus = state.filters.status === "ALL" || (isDefaulter(item) ? "LOW" : "GOOD") === state.filters.status;
        const byMin = normalizePercentage(item.attendancePercentage) >= state.filters.min;
        return bySearch && byStatus && byMin;
    });
    return sortRecords(filtered);
}

function paginate(records) {
    const totalPages = Math.max(1, Math.ceil(records.length / state.pageSize));
    state.page = Math.min(Math.max(1, state.page), totalPages);
    const start = (state.page - 1) * state.pageSize;
    return { rows: records.slice(start, start + state.pageSize), totalPages };
}

function renderReportTable(records) {
    reportTableBody.innerHTML = "";
    records.forEach((item) => {
        const low = isDefaulter(item);
        const status = low ? "LOW" : "GOOD";
        const row = document.createElement("tr");
        if (low) row.classList.add("low-row");
        row.innerHTML = `
            <td class="col-uid">${escapeHtml(item.uid ?? "")}</td>
            <td class="col-name">${escapeHtml(item.name ?? "")}${low ? "<span class=\"defaulter-flag\">Defaulter</span>" : ""}</td>
            <td class="col-presentDays">${escapeHtml(item.presentDays ?? 0)}</td>
            <td class="col-absentDays">${escapeHtml(item.absentDays ?? 0)}</td>
            <td class="col-totalDays">${escapeHtml(item.totalDays ?? 0)}</td>
            <td class="col-attendancePercentage">${normalizePercentage(item.attendancePercentage).toFixed(2)}%</td>
            <td class="col-status"><span class="status-pill ${status === "GOOD" ? "status-good" : "status-low"}">${status}</span></td>
        `;
        reportTableBody.appendChild(row);
    });
}

function clearAnalytics() {
    totalStudentsValue.textContent = "0";
    avgAttendanceValue.textContent = "0.00%";
    defaultersValue.textContent = "0";
    topPerformerValue.textContent = "-";
    lowestPerformerValue.textContent = "-";
    goodRateValue.textContent = "0%";
    medianAttendanceValue.textContent = "0%";
    analyticsPanel.classList.add("hidden");
    if (barChart) {
        barChart.destroy();
        barChart = null;
    }
    if (pieChart) {
        pieChart.destroy();
        pieChart = null;
    }
}

function updateSummaryCards(records) {
    const total = records.length;
    const percentages = records.map((x) => normalizePercentage(x.attendancePercentage));
    const avg = total ? percentages.reduce((a, b) => a + b, 0) / total : 0;
    const defaulters = records.filter((x) => isDefaulter(x)).length;
    const good = total - defaulters;
    const goodRate = total ? (good / total) * 100 : 0;
    const median = getMedian(percentages);
    totalStudentsValue.textContent = String(total);
    avgAttendanceValue.textContent = `${avg.toFixed(2)}%`;
    defaultersValue.textContent = String(defaulters);
    goodRateValue.textContent = `${goodRate.toFixed(1)}%`;
    medianAttendanceValue.textContent = `${median.toFixed(1)}%`;
    if (!total) return;
    const sorted = [...records].sort((a, b) => normalizePercentage(b.attendancePercentage) - normalizePercentage(a.attendancePercentage));
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    topPerformerValue.textContent = `${top.name ?? top.uid} (${normalizePercentage(top.attendancePercentage).toFixed(1)}%)`;
    lowestPerformerValue.textContent = `${low.name ?? low.uid} (${normalizePercentage(low.attendancePercentage).toFixed(1)}%)`;
}

function renderAttendanceBarChart(records) {
    if (typeof Chart === "undefined" || !attendanceBarChartCanvas) return;
    if (barChart) barChart.destroy();
    const chartData = records.slice(0, 40);
    const labels = chartData.map((x) => String(x.name ?? "").trim() || `UID ${x.uid ?? ""}`);
    const values = chartData.map((x) => normalizePercentage(x.attendancePercentage));
    const colors = values.map((v) => (v >= ATTENDANCE_THRESHOLD ? GOOD_COLOR_SOFT : LOW_COLOR_SOFT));
    barChart = new Chart(attendanceBarChartCanvas, {
        type: "bar",
        data: { labels, datasets: [{ label: "Attendance %", data: values, backgroundColor: colors, borderColor: colors.map((c) => c.replace("0.85", "1")), borderWidth: 1, borderRadius: 8, maxBarThickness: 42 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 650, easing: "easeOutQuart" },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `${Number(ctx.parsed.y).toFixed(2)}%` } } },
            scales: {
                y: { beginAtZero: true, max: 100, ticks: { callback: (v) => `${v}%` }, grid: { color: "rgba(48, 86, 121, 0.12)" } },
                x: { ticks: { autoSkip: true, maxRotation: 0 }, grid: { display: false } }
            }
        }
    });
}

function renderAttendancePieChart(records) {
    if (typeof Chart === "undefined" || !attendancePieChartCanvas) return;
    if (pieChart) pieChart.destroy();
    const low = records.filter((x) => isDefaulter(x)).length;
    const good = records.length - low;
    pieChart = new Chart(attendancePieChartCanvas, {
        type: "pie",
        data: { labels: ["GOOD", "LOW"], datasets: [{ data: [good, low], backgroundColor: [GOOD_COLOR, LOW_COLOR], borderColor: ["#ffffff", "#ffffff"], borderWidth: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: { duration: 650, easing: "easeOutQuart" }, plugins: { legend: { position: "bottom", labels: { boxWidth: 14, usePointStyle: true } } } }
    });
}

function updateAnalytics(records) {
    updateSummaryCards(records);
    renderAttendanceBarChart(records);
    renderAttendancePieChart(records);
    analyticsPanel.classList.remove("hidden");
}

function updatePagination(totalRecords, totalPages) {
    if (!paginationControls) return;
    if (!totalRecords) {
        paginationControls.classList.add("hidden");
        return;
    }
    paginationControls.classList.remove("hidden");
    pageInfo.textContent = `Page ${state.page} of ${totalPages}`;
    prevPageButton.disabled = state.page <= 1;
    nextPageButton.disabled = state.page >= totalPages;
}

function refreshTableAndAnalyticsFromState() {
    state.filtered = applyFilters(state.raw);
    applyColumnVisibility();
    if (!state.filtered.length) {
        reportTableBody.innerHTML = "";
        clearAnalytics();
        emptyState.textContent = state.raw.length ? "No records match current filters." : "No attendance data found.";
        emptyState.classList.remove("hidden");
        updatePagination(0, 1);
        return;
    }
    emptyState.classList.add("hidden");
    const { rows, totalPages } = paginate(state.filtered);
    renderReportTable(rows);
    applyColumnVisibility();
    updateAnalytics(state.filtered);
    updatePagination(state.filtered.length, totalPages);
}

async function loadReport({ silentToast = false, autoTriggered = false } = {}) {
    if (state.loading) return;
    state.loading = true;
    reportLoader.classList.remove("hidden");
    if (!autoTriggered) loadReportButton.disabled = true;
    try {
        const response = await fetch(`${API_BASE_URL}/api/attendance/report`);
        if (!response.ok) throw new Error(await getErrorMessage(response));
        const reportData = await response.json();
        state.raw = Array.isArray(reportData) ? reportData : [];
        state.page = 1;
        setApiStatus("online", "API Connected");
        if (tableControls) tableControls.classList.toggle("hidden", state.raw.length === 0);
        refreshTableAndAnalyticsFromState();
        if (reportUpdatedAt) reportUpdatedAt.textContent = formatNow();
        if (!silentToast) showToast(state.raw.length ? "success" : "warn", state.raw.length ? "Attendance report refreshed." : "No attendance records found.");
    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load report.";
        emptyState.textContent = `Could not load report: ${message}`;
        emptyState.classList.remove("hidden");
        if (tableControls) tableControls.classList.add("hidden");
        reportTableBody.innerHTML = "";
        clearAnalytics();
        updatePagination(0, 1);
        setApiStatus("offline", "API Unreachable");
        if (!silentToast) showToast("error", `Report error: ${message}`);
    } finally {
        reportLoader.classList.add("hidden");
        loadReportButton.disabled = false;
        state.loading = false;
    }
}

function exportFilteredCsv() {
    if (!state.filtered.length) {
        showToast("warn", "No data available for export.");
        return;
    }
    const header = ["UID", "Name", "PresentDays", "AbsentDays", "TotalDays", "AttendancePercentage", "AttendanceStatus"];
    const rows = state.filtered.map((item) => [
        item.uid ?? "",
        item.name ?? "",
        item.presentDays ?? 0,
        item.absentDays ?? 0,
        item.totalDays ?? 0,
        normalizePercentage(item.attendancePercentage).toFixed(2),
        isDefaulter(item) ? "LOW" : "GOOD"
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, "\"\"")}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("success", "CSV exported successfully.");
}

function resetFilters() {
    state.filters = { search: "", status: "ALL", min: 0 };
    state.sort = { field: "attendancePercentage", dir: "desc" };
    state.pageSize = 10;
    state.columnVisibility = {
        uid: true,
        name: true,
        presentDays: true,
        absentDays: true,
        totalDays: true,
        attendancePercentage: true,
        status: true
    };
    state.page = 1;
    searchInput.value = "";
    statusFilter.value = "ALL";
    minAttendanceFilter.value = "0";
    minAttendanceValue.textContent = "0%";
    sortField.value = "attendancePercentage";
    sortDirection.value = "desc";
    rowsPerPage.value = "10";
    syncColumnToggleInputs();
    refreshTableAndAnalyticsFromState();
    showToast("success", "Filters reset.");
}

function setAutoRefresh(enabled) {
    if (state.autoTimer) {
        clearInterval(state.autoTimer);
        state.autoTimer = null;
    }
    if (!enabled) {
        showToast("warn", "Auto refresh disabled.");
        return;
    }
    state.autoTimer = setInterval(() => loadReport({ silentToast: true, autoTriggered: true }), AUTO_REFRESH_MS);
    showToast("success", "Auto refresh enabled (60 seconds).");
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
        showToast("error", message);
        return;
    }
    const formData = new FormData();
    formData.append("file", file);
    const selectedDate = attendanceDateInput?.value?.trim() || "";
    const uploadUrl = selectedDate ? `${API_BASE_URL}/api/attendance/upload?date=${encodeURIComponent(selectedDate)}` : `${API_BASE_URL}/api/attendance/upload`;
    uploadButton.disabled = true;
    uploadLoader.classList.remove("hidden");
    try {
        const response = await fetch(uploadUrl, { method: "POST", body: formData });
        if (!response.ok) throw new Error(await getErrorMessage(response));
        const result = await response.json();
        const dateInfo = result.date ? `Date: ${result.date}. ` : "";
        const summaryMessage = `Processed: ${result.processed}, Inserted: ${result.inserted}, Duplicates: ${result.duplicates}, Invalid: ${result.invalid}, Unknown Students: ${result.unknownStudents}.`;
        const backendMessage = result.message ? ` ${result.message}` : "";
        showUploadMessage("success", `Upload successful. ${dateInfo}${summaryMessage}${backendMessage}`);
        showToast("success", "Attendance uploaded successfully.");
        if (result.inserted === 0 && result.duplicates > 0) showToast("warn", "Attendance already uploaded for this date.");
        setApiStatus("online", "API Connected");
        recordUploadHistory(file.name, result, result.date || selectedDate || "Today");
        fileInput.value = "";
        updateSelectedFileMeta();
        if (state.autoTimer) loadReport({ silentToast: true, autoTriggered: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        showUploadMessage("error", message);
        showToast("error", `Upload failed: ${message}`);
        setApiStatus("offline", "API Unreachable");
    } finally {
        uploadButton.disabled = false;
        uploadLoader.classList.add("hidden");
    }
});

loadReportButton.addEventListener("click", () => loadReport());
if (themeToggleButton) themeToggleButton.addEventListener("click", toggleTheme);
if (fileInput) fileInput.addEventListener("change", updateSelectedFileMeta);
if (searchInput) searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value || "";
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (statusFilter) statusFilter.addEventListener("change", (e) => {
    state.filters.status = e.target.value || "ALL";
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (minAttendanceFilter) minAttendanceFilter.addEventListener("input", (e) => {
    state.filters.min = Number(e.target.value || 0);
    minAttendanceValue.textContent = `${state.filters.min}%`;
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (sortField) sortField.addEventListener("change", (e) => {
    state.sort.field = e.target.value || "attendancePercentage";
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (sortDirection) sortDirection.addEventListener("change", (e) => {
    state.sort.dir = e.target.value || "desc";
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (rowsPerPage) rowsPerPage.addEventListener("change", (e) => {
    state.pageSize = Number(e.target.value || 10);
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (resetFiltersButton) resetFiltersButton.addEventListener("click", resetFilters);
if (exportCsvButton) exportCsvButton.addEventListener("click", exportFilteredCsv);
if (exportJsonButton) exportJsonButton.addEventListener("click", exportFilteredJson);
if (copySummaryButton) copySummaryButton.addEventListener("click", copyFilteredSummary);
if (printReportButton) printReportButton.addEventListener("click", () => {
    if (!state.filtered.length) {
        showToast("warn", "No data available to print.");
        return;
    }
    window.print();
});
if (prevPageButton) prevPageButton.addEventListener("click", () => {
    state.page = Math.max(1, state.page - 1);
    refreshTableAndAnalyticsFromState();
});
if (nextPageButton) nextPageButton.addEventListener("click", () => {
    const totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
    state.page = Math.min(totalPages, state.page + 1);
    refreshTableAndAnalyticsFromState();
});
if (autoRefreshToggle) autoRefreshToggle.addEventListener("change", (e) => setAutoRefresh(Boolean(e.target.checked)));

if (savePresetButton) savePresetButton.addEventListener("click", saveCurrentPreset);
if (applyPresetButton) applyPresetButton.addEventListener("click", applySelectedPreset);
if (deletePresetButton) deletePresetButton.addEventListener("click", deleteSelectedPreset);

if (presetNameInput) {
    presetNameInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            saveCurrentPreset();
        }
    });
}

columnToggleInputs.forEach((input) => {
    input.addEventListener("change", (event) => {
        const target = event.currentTarget;
        const column = target.dataset.columnToggle;
        state.columnVisibility[column] = Boolean(target.checked);
        applyColumnVisibility();
    });
});

window.addEventListener("keydown", (event) => {
    if (!event.altKey) return;

    if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        loadReport();
    } else if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        exportFilteredCsv();
    } else if (event.key.toLowerCase() === "j") {
        event.preventDefault();
        exportFilteredJson();
    } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        if (searchInput) searchInput.focus();
    }
});

initializeTheme();
updateSelectedFileMeta();
loadUploadHistoryFromStorage();
renderUploadHistory();
loadPresetsFromStorage();
renderPresetOptions();
syncColumnToggleInputs();
applyColumnVisibility();
checkBackendConnection(true);
setInterval(() => checkBackendConnection(true), 120000);
