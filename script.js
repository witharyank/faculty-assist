const API_BASE_URL = "http://localhost:8080";
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const THEME_STORAGE_KEY = "faculty_assist_theme";
const AUTO_REFRESH_MS = 60 * 1000;
const UPLOAD_HISTORY_KEY = "faculty_assist_upload_history";
const PRESETS_STORAGE_KEY = "faculty_assist_filter_presets";
const TREND_HISTORY_KEY = "faculty_assist_trend_history";
const THRESHOLD_KEY = "faculty_assist_threshold";

const GOOD_COLOR = "#0e8e61";
const LOW_COLOR = "#cb3d3d";
const GOOD_COLOR_SOFT = "rgba(14, 142, 97, 0.85)";
const LOW_COLOR_SOFT = "rgba(203, 61, 61, 0.85)";

const uploadForm = document.getElementById("uploadForm");
const uploadTypeSelect = document.getElementById("uploadTypeSelect");
const fileInput = document.getElementById("attendanceFile");
const attendanceDateInput = document.getElementById("attendanceDate");
const uploadButton = document.getElementById("uploadBtn");
const uploadLoader = document.getElementById("uploadLoader");
const uploadMessage = document.getElementById("uploadMessage");
const selectedFileMeta = document.getElementById("selectedFileMeta");
const uploadHistoryList = document.getElementById("uploadHistoryList");
const uploadDropzone = document.getElementById("uploadDropzone");
const uploadProgressWrap = document.getElementById("uploadProgressWrap");
const uploadProgressBar = document.getElementById("uploadProgressBar");
const uploadProgressText = document.getElementById("uploadProgressText");
const particleLayer = document.getElementById("particleLayer");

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
const topPerformerTrend = document.getElementById("topPerformerTrend");
const goodRateValue = document.getElementById("goodRateValue");
const medianAttendanceValue = document.getElementById("medianAttendanceValue");
const classHealthValue = document.getElementById("classHealthValue");
const classHealthTrend = document.getElementById("classHealthTrend");
const attendanceBarChartCanvas = document.getElementById("attendanceBarChart");
const attendancePieChartCanvas = document.getElementById("attendancePieChart");
const attendanceTrendChartCanvas = document.getElementById("attendanceTrendChart");
const sparklineTotalCanvas = document.getElementById("sparklineTotal");
const sparklineAverageCanvas = document.getElementById("sparklineAverage");
const sparklineDefaultersCanvas = document.getElementById("sparklineDefaulters");
const sparklineGoodRateCanvas = document.getElementById("sparklineGoodRate");
const defaulterAlertList = document.getElementById("defaulterAlertList");
const smartInsightsList = document.getElementById("smartInsightsList");
const skeletonPanel = document.getElementById("skeletonPanel");
const pageInfo = document.getElementById("pageInfo");
const heatmapContainer = document.getElementById("attendanceHeatmap");
const heatmapTooltip = document.getElementById("heatmapTooltip");

const themeToggleButton = document.getElementById("themeToggleBtn");
const sidebarToggleButton = document.getElementById("sidebarToggleBtn");
const notificationBellButton = document.getElementById("notificationBellBtn");
const notificationPanel = document.getElementById("notificationPanel");
const notificationList = document.getElementById("notificationList");
const notificationCount = document.getElementById("notificationCount");
const clearNotificationsButton = document.getElementById("clearNotificationsBtn");
const apiStatusBadge = document.getElementById("apiStatusBadge");
const apiStatusText = document.getElementById("apiStatusText");
const toastContainer = document.getElementById("toastContainer");

const autoRefreshToggle = document.getElementById("autoRefreshToggle");
const searchInput = document.getElementById("searchInput");
const minAttendanceFilter = document.getElementById("minAttendanceFilter");
const minAttendanceValue = document.getElementById("minAttendanceValue");
const sortField = document.getElementById("sortField");
const sortDirection = document.getElementById("sortDirection");
const rowsPerPage = document.getElementById("rowsPerPage");
const resetFiltersButton = document.getElementById("resetFiltersBtn");
const clearAllFiltersButton = document.getElementById("clearAllFiltersBtn");
const activeFilterChips = document.getElementById("activeFilterChips");
const statusGoodFilter = document.getElementById("statusGoodFilter");
const statusLowFilter = document.getElementById("statusLowFilter");
const exportCsvButton = document.getElementById("exportCsvBtn");
const exportJsonButton = document.getElementById("exportJsonBtn");
const exportPdfButton = document.getElementById("exportPdfBtn");
const downloadChartButton = document.getElementById("downloadChartBtn");
const copySummaryButton = document.getElementById("copySummaryBtn");
const previewPrintButton = document.getElementById("previewPrintBtn");
const printReportButton = document.getElementById("printReportBtn");
const prevPageButton = document.getElementById("prevPageBtn");
const nextPageButton = document.getElementById("nextPageBtn");
const presetNameInput = document.getElementById("presetNameInput");
const presetSelect = document.getElementById("presetSelect");
const savePresetButton = document.getElementById("savePresetBtn");
const applyPresetButton = document.getElementById("applyPresetBtn");
const deletePresetButton = document.getElementById("deletePresetBtn");
const columnToggleInputs = Array.from(document.querySelectorAll("[data-column-toggle]"));
const thresholdSlider = document.getElementById("thresholdSlider");
const thresholdValue = document.getElementById("thresholdValue");
const themeColorPicker = document.getElementById("themeColorPicker");
const animationsToggle = document.getElementById("animationsToggle");
const clearHistoryButton = document.getElementById("clearHistoryBtn");
const sideLinks = Array.from(document.querySelectorAll(".side-link"));
const studentModal = document.getElementById("studentModal");
const closeStudentModalButton = document.getElementById("closeStudentModalBtn");
const modalStudentTitle = document.getElementById("modalStudentTitle");
const modalStudentStatus = document.getElementById("modalStudentStatus");
const modalStudentTrend = document.getElementById("modalStudentTrend");
const modalStudentRisk = document.getElementById("modalStudentRisk");
const studentHistoryChartCanvas = document.getElementById("studentHistoryChart");
const printPreviewModal = document.getElementById("printPreviewModal");
const closePrintPreviewButton = document.getElementById("closePrintPreviewBtn");
const printNowButton = document.getElementById("printNowBtn");
const printPreviewContent = document.getElementById("printPreviewContent");

const state = {
    raw: [],
    filtered: [],
    page: 1,
    pageSize: 10,
    filters: { search: "", statuses: { GOOD: true, LOW: true }, min: 0 },
    sort: { field: "attendancePercentage", dir: "desc" },
    loading: false,
    searchDebounceTimer: null,
    autoTimer: null,
    presets: {},
    uploadHistory: [],
    trendHistory: [],
    threshold: 75,
    accentColor: "#0f84d8",
    animationsEnabled: true,
    notifications: [],
    heatmapDays: 7,
    previousAttendanceMap: {},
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
let trendChart = null;
let studentHistoryChart = null;
let sparklineTotalChart = null;
let sparklineAverageChart = null;
let sparklineDefaulterChart = null;
let sparklineGoodRateChart = null;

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

function addNotification(message, category = "info") {
    const last = state.notifications[0];
    if (last && last.message === message) {
        return;
    }
    state.notifications.unshift({
        message,
        category,
        timestamp: new Date().toISOString()
    });
    state.notifications = state.notifications.slice(0, 25);
    renderNotifications();
}

function renderNotifications() {
    if (!notificationList || !notificationCount) return;
    notificationList.innerHTML = "";
    if (!state.notifications.length) {
        notificationList.innerHTML = "<li class=\"history-empty\">No notifications yet.</li>";
        notificationCount.classList.add("hidden");
        return;
    }

    notificationCount.classList.remove("hidden");
    notificationCount.textContent = String(state.notifications.length);

    state.notifications.slice(0, 10).forEach((item) => {
        const li = document.createElement("li");
        li.className = "notification-item";
        li.textContent = `${formatHistoryTimestamp(item.timestamp)} - ${item.message}`;
        notificationList.appendChild(li);
    });
}

function clearNotifications() {
    state.notifications = [];
    renderNotifications();
}

function applyRippleEffect(button, event) {
    if (!button || !state.animationsEnabled) return;
    const circle = document.createElement("span");
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
    circle.classList.add("ripple");
    const oldRipple = button.getElementsByClassName("ripple")[0];
    if (oldRipple) oldRipple.remove();
    button.appendChild(circle);
}

function initializeRippleButtons() {
    document.querySelectorAll(".btn").forEach((button) => {
        button.addEventListener("click", (event) => applyRippleEffect(button, event));
    });
}

function initializeParticles() {
    if (!particleLayer) return;
    particleLayer.innerHTML = "";
    if (!state.animationsEnabled) return;
    for (let index = 0; index < 16; index += 1) {
        const particle = document.createElement("span");
        particle.className = "particle";
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${6 + Math.random() * 8}s`;
        particle.style.animationDelay = `${Math.random() * 2}s`;
        particleLayer.appendChild(particle);
    }
}

function applyAccentColor(color) {
    const safeColor = /^#([0-9A-F]{3}){1,2}$/i.test(color) ? color : "#0f84d8";
    state.accentColor = safeColor;
    document.documentElement.style.setProperty("--brand", safeColor);
    if (themeColorPicker) themeColorPicker.value = safeColor;
    localStorage.setItem("faculty_assist_accent", safeColor);
}

function loadAccentColor() {
    const saved = localStorage.getItem("faculty_assist_accent");
    applyAccentColor(saved || "#0f84d8");
}

function loadAnimationPreference() {
    const saved = localStorage.getItem("faculty_assist_anim");
    state.animationsEnabled = saved !== "off";
    if (animationsToggle) animationsToggle.checked = state.animationsEnabled;
    document.body.classList.toggle("no-animations", !state.animationsEnabled);
}

function renderActiveFilterChips() {
    if (!activeFilterChips) return;
    const chips = [];
    if (state.filters.search) chips.push(`Search: ${state.filters.search}`);
    if (state.filters.min > 0) chips.push(`Min >= ${state.filters.min}%`);
    if (!state.filters.statuses.GOOD || !state.filters.statuses.LOW) {
        const statuses = [];
        if (state.filters.statuses.GOOD) statuses.push("GOOD");
        if (state.filters.statuses.LOW) statuses.push("LOW");
        chips.push(`Status: ${statuses.join(", ") || "None"}`);
    }
    if (state.sort.field !== "attendancePercentage" || state.sort.dir !== "desc") {
        chips.push(`Sort: ${state.sort.field} (${state.sort.dir})`);
    }

    activeFilterChips.innerHTML = "";
    if (!chips.length) {
        activeFilterChips.innerHTML = "<span class=\"history-empty\">No active filters.</span>";
        return;
    }
    chips.forEach((chipText) => {
        const chip = document.createElement("span");
        chip.className = "filter-chip";
        chip.textContent = chipText;
        activeFilterChips.appendChild(chip);
    });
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

function animateCounter(element, target, suffix = "", decimals = 0, duration = 600) {
    if (!element) return;
    const endValue = Number.isFinite(target) ? target : 0;
    const start = performance.now();
    const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = endValue * eased;
        element.textContent = `${value.toFixed(decimals)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function setSkeletonLoading(isLoading) {
    if (!skeletonPanel) return;
    skeletonPanel.classList.toggle("hidden", !isLoading);
}

function loadThresholdFromStorage() {
    const stored = Number(localStorage.getItem(THRESHOLD_KEY));
    state.threshold = Number.isFinite(stored) && stored >= 50 && stored <= 95 ? stored : 75;
    if (thresholdSlider) thresholdSlider.value = String(state.threshold);
    if (thresholdValue) thresholdValue.textContent = `${state.threshold}%`;
}

function loadTrendHistoryFromStorage() {
    try {
        const raw = localStorage.getItem(TREND_HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        state.trendHistory = Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
        state.trendHistory = [];
    }
}

function saveTrendHistoryToStorage() {
    localStorage.setItem(TREND_HISTORY_KEY, JSON.stringify(state.trendHistory));
}

function pushTrendSnapshot(records) {
    if (!records.length) return;
    const avg = records.reduce((sum, item) => sum + normalizePercentage(item.attendancePercentage), 0) / records.length;
    const defaulters = records.filter((item) => isDefaulter(item)).length;
    const goodRate = ((records.length - defaulters) / records.length) * 100;
    state.trendHistory.push({
        timestamp: new Date().toISOString(),
        averageAttendance: Number(avg.toFixed(2)),
        defaulters,
        totalStudents: records.length,
        goodRate: Number(goodRate.toFixed(2))
    });
    state.trendHistory = state.trendHistory.slice(-30);
    saveTrendHistoryToStorage();
}

function updateNavActiveState() {
    const offsets = sideLinks.map((link) => {
        const targetId = link.dataset.navTarget;
        const section = document.getElementById(targetId);
        if (!section) return { link, top: Number.POSITIVE_INFINITY };
        const top = Math.abs(section.getBoundingClientRect().top - 120);
        return { link, top };
    });

    offsets.sort((a, b) => a.top - b.top);
    sideLinks.forEach((link) => link.classList.remove("active"));
    if (offsets[0]?.link) offsets[0].link.classList.add("active");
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
    return normalizePercentage(item.attendancePercentage) < state.threshold;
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

function clearUploadHistory() {
    state.uploadHistory = [];
    saveUploadHistoryToStorage();
    renderUploadHistory();
    showToast("success", "Upload history cleared.");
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
        statuses: {
            GOOD: payload.filters?.statuses?.GOOD !== false,
            LOW: payload.filters?.statuses?.LOW !== false
        },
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
    if (statusGoodFilter) statusGoodFilter.checked = state.filters.statuses.GOOD;
    if (statusLowFilter) statusLowFilter.checked = state.filters.statuses.LOW;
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
        const status = isDefaulter(item) ? "LOW" : "GOOD";
        const byStatus = state.filters.statuses[status] === true;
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
    const chunkSize = 30;
    let index = 0;

    const renderChunk = () => {
        const fragment = document.createDocumentFragment();
        const end = Math.min(index + chunkSize, records.length);
        for (let cursor = index; cursor < end; cursor += 1) {
            const item = records[cursor];
            const low = isDefaulter(item);
            const status = low ? "LOW" : "GOOD";
            const percentage = normalizePercentage(item.attendancePercentage);
            const row = document.createElement("tr");
            if (low) row.classList.add("low-row");
            if (percentage >= 90) row.classList.add("top-row");
            row.innerHTML = `
                <td class="col-uid">${escapeHtml(item.uid ?? "")}</td>
                <td class="col-name">${escapeHtml(item.name ?? "")}${low ? "<span class=\"defaulter-flag\">Defaulter</span>" : ""}</td>
                <td class="col-presentDays">${escapeHtml(item.presentDays ?? 0)}</td>
                <td class="col-absentDays">${escapeHtml(item.absentDays ?? 0)}</td>
                <td class="col-totalDays">${escapeHtml(item.totalDays ?? 0)}</td>
                <td class="col-attendancePercentage">${percentage.toFixed(2)}%</td>
                <td class="col-status"><span class="status-pill ${status === "GOOD" ? "status-good" : "status-low"}">${status}</span></td>
            `;
            fragment.appendChild(row);
        }
        reportTableBody.appendChild(fragment);
        index = end;
        if (index < records.length) {
            requestAnimationFrame(renderChunk);
        }
    };

    renderChunk();
}

function clearAnalytics() {
    totalStudentsValue.textContent = "0";
    avgAttendanceValue.textContent = "0%";
    defaultersValue.textContent = "0";
    topPerformerValue.textContent = "-";
    classHealthValue.textContent = "0%";
    if (classHealthTrend) classHealthTrend.textContent = "→ Stable";
    if (topPerformerTrend) topPerformerTrend.textContent = "→ Stable";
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
    if (trendChart) {
        trendChart.destroy();
        trendChart = null;
    }
    if (defaulterAlertList) {
        defaulterAlertList.innerHTML = "<li class=\"history-empty\">No alerts yet.</li>";
    }
    if (smartInsightsList) {
        smartInsightsList.innerHTML = "<li class=\"history-empty\">Load report to generate insights.</li>";
    }
    if (heatmapContainer) {
        heatmapContainer.innerHTML = "";
    }
    hideHeatmapTooltip();
}

function updateSummaryCards(records) {
    const total = records.length;
    const percentages = records.map((x) => normalizePercentage(x.attendancePercentage));
    const avg = total ? percentages.reduce((a, b) => a + b, 0) / total : 0;
    const defaulters = records.filter((x) => isDefaulter(x)).length;
    const good = total - defaulters;
    const goodRate = total ? (good / total) * 100 : 0;
    const median = getMedian(percentages);
    const health = Math.max(0, Math.min(100, avg - (defaulters / Math.max(1, total)) * 15 + (goodRate * 0.2)));

    animateCounter(totalStudentsValue, total, "", 0, 550);
    animateCounter(avgAttendanceValue, avg, "%", 2, 650);
    animateCounter(defaultersValue, defaulters, "", 0, 600);
    animateCounter(goodRateValue, goodRate, "%", 1, 620);
    animateCounter(medianAttendanceValue, median, "%", 1, 640);
    animateCounter(classHealthValue, health, "%", 1, 700);

    if (!total) {
        topPerformerValue.textContent = "-";
        return;
    }
    const sorted = [...records].sort((a, b) => normalizePercentage(b.attendancePercentage) - normalizePercentage(a.attendancePercentage));
    const top = sorted[0];
    topPerformerValue.textContent = `${top.name ?? top.uid} (${normalizePercentage(top.attendancePercentage).toFixed(1)}%)`;
}

function renderAttendanceBarChart(records) {
    if (typeof Chart === "undefined" || !attendanceBarChartCanvas) return;
    if (barChart) barChart.destroy();
    const chartData = records.slice(0, 40);
    const labels = chartData.map((x) => String(x.name ?? "").trim() || `UID ${x.uid ?? ""}`);
    const values = chartData.map((x) => normalizePercentage(x.attendancePercentage));
    const colors = values.map((v) => (v >= state.threshold ? GOOD_COLOR_SOFT : LOW_COLOR_SOFT));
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

function renderAttendanceTrendChart() {
    if (typeof Chart === "undefined" || !attendanceTrendChartCanvas) return;
    if (trendChart) trendChart.destroy();

    const trend = state.trendHistory.slice(-12);
    const labels = trend.map((item) => formatHistoryTimestamp(item.timestamp));
    const values = trend.map((item) => Number(item.averageAttendance ?? 0));

    trendChart = new Chart(attendanceTrendChartCanvas, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Average Attendance %",
                data: values,
                borderColor: "rgba(15, 132, 216, 1)",
                backgroundColor: "rgba(15, 132, 216, 0.15)",
                fill: true,
                tension: 0.35,
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { callback: (value) => `${value}%` }
                }
            }
        }
    });
}

function renderSparkline(canvas, values, color) {
    if (typeof Chart === "undefined" || !canvas) return null;
    return new Chart(canvas, {
        type: "line",
        data: {
            labels: values.map((_, index) => `P${index + 1}`),
            datasets: [{
                data: values,
                borderColor: color,
                borderWidth: 2,
                tension: 0.35,
                pointRadius: 0,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
}

function renderSummarySparklines(records) {
    const trend = state.trendHistory.slice(-8);
    const avgSeries = trend.length ? trend.map((item) => Number(item.averageAttendance)) : [0, 0, 0];
    const defaulterSeries = trend.length
        ? trend.map((item) => Number(item.defaulters ?? 0))
        : [0, 0, 0];
    const totalSeries = trend.length
        ? trend.map((item) => Number(item.totalStudents ?? records.length))
        : [records.length, records.length, records.length];
    const goodRateSeries = trend.length
        ? trend.map((item) => Number(item.goodRate ?? 0))
        : [0, 0, 0];

    if (sparklineTotalChart) sparklineTotalChart.destroy();
    if (sparklineAverageChart) sparklineAverageChart.destroy();
    if (sparklineDefaulterChart) sparklineDefaulterChart.destroy();
    if (sparklineGoodRateChart) sparklineGoodRateChart.destroy();

    sparklineTotalChart = renderSparkline(sparklineTotalCanvas, totalSeries, "#1aa9d8");
    sparklineAverageChart = renderSparkline(sparklineAverageCanvas, avgSeries, "#0e8e61");
    sparklineDefaulterChart = renderSparkline(sparklineDefaultersCanvas, defaulterSeries, "#cb3d3d");
    sparklineGoodRateChart = renderSparkline(sparklineGoodRateCanvas, goodRateSeries, "#0f84d8");
}

function getHeatmapDays(totalDays) {
    const dayCount = Math.max(1, Number(totalDays) || 7);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = [];

    for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
        const date = new Date(today);
        date.setDate(today.getDate() - offset);
        days.push(date);
    }

    return days;
}

function getHeatmapCellState(student, dayIndex, totalColumns) {
    const totalDaysRaw = Number(student.totalDays);
    const presentDaysRaw = Number(student.presentDays);
    const totalDays = Number.isFinite(totalDaysRaw) ? Math.max(0, totalDaysRaw) : 0;

    if (totalDays === 0) {
        return "nodata";
    }

    const daysWithData = Math.min(totalColumns, totalDays);
    const firstDataColumn = totalColumns - daysWithData;
    if (dayIndex < firstDataColumn) {
        return "nodata";
    }

    const percentageRatio = normalizePercentage(student.attendancePercentage) / 100;
    const ratioFromCounts = totalDays > 0 && Number.isFinite(presentDaysRaw)
        ? Math.min(1, Math.max(0, presentDaysRaw / totalDays))
        : percentageRatio;
    const ratio = Number.isFinite(ratioFromCounts) ? ratioFromCounts : percentageRatio;

    const numericUid = Number(student.uid);
    const seed = Math.abs(((Number.isFinite(numericUid) ? numericUid : 0) * 37) + (dayIndex * 17) + (totalDays * 13)) % 100;
    return seed < ratio * 100 ? "present" : "absent";
}

function positionHeatmapTooltip(event) {
    if (!heatmapTooltip) return;
    const offset = 12;
    const tooltipWidth = heatmapTooltip.offsetWidth || 0;
    const tooltipHeight = heatmapTooltip.offsetHeight || 0;

    let left = event.clientX + offset;
    let top = event.clientY + offset;
    const maxLeft = window.innerWidth - tooltipWidth - 8;
    const maxTop = window.innerHeight - tooltipHeight - 8;

    if (left > maxLeft) {
        left = event.clientX - tooltipWidth - offset;
    }
    if (top > maxTop) {
        top = event.clientY - tooltipHeight - offset;
    }

    heatmapTooltip.style.left = `${Math.max(8, left)}px`;
    heatmapTooltip.style.top = `${Math.max(8, top)}px`;
}

function hideHeatmapTooltip() {
    if (!heatmapTooltip) return;
    heatmapTooltip.classList.add("hidden");
}

function showHeatmapTooltip(event, studentName, dateLabel, statusLabel) {
    if (!heatmapTooltip) return;
    heatmapTooltip.innerHTML = `<strong>${escapeHtml(studentName)}</strong><br>${escapeHtml(dateLabel)}<br>Status: ${escapeHtml(statusLabel)}`;
    heatmapTooltip.classList.remove("hidden");
    positionHeatmapTooltip(event);
}

function renderHeatmap(records) {
    if (!heatmapContainer) return;

    hideHeatmapTooltip();
    heatmapContainer.innerHTML = "";

    const days = getHeatmapDays(state.heatmapDays);
    const selected = records.slice(0, 12);
    const dayFormatter = new Intl.DateTimeFormat(undefined, { weekday: "short" });
    const tooltipDateFormatter = new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

    if (!selected.length) {
        heatmapContainer.style.gridTemplateColumns = "1fr";
        heatmapContainer.innerHTML = "<span class=\"history-empty\">No heatmap data.</span>";
        return;
    }

    heatmapContainer.style.gridTemplateColumns = `130px repeat(${days.length}, 14px)`;

    const cornerLabel = document.createElement("div");
    cornerLabel.className = "heatmap-day-label heatmap-corner-label";
    cornerLabel.textContent = "Student";
    heatmapContainer.appendChild(cornerLabel);

    days.forEach((date) => {
        const dayLabel = document.createElement("div");
        dayLabel.className = "heatmap-day-label";
        dayLabel.textContent = dayFormatter.format(date);
        dayLabel.title = tooltipDateFormatter.format(date);
        heatmapContainer.appendChild(dayLabel);
    });

    selected.forEach((student) => {
        const studentName = String(student.name ?? `UID ${student.uid}`);
        const label = document.createElement("div");
        label.className = "heatmap-student-label";
        label.textContent = studentName;
        label.title = studentName;
        heatmapContainer.appendChild(label);

        days.forEach((date, dayIndex) => {
            const stateLabel = getHeatmapCellState(student, dayIndex, days.length);
            const statusText = stateLabel === "present"
                ? "Present"
                : stateLabel === "absent"
                    ? "Absent"
                    : "No Data";
            const dateText = tooltipDateFormatter.format(date);

            const cell = document.createElement("div");
            cell.className = `heatmap-cell state-${stateLabel}`;
            cell.setAttribute("role", "img");
            cell.setAttribute("aria-label", `${studentName}, ${dateText}, ${statusText}`);

            cell.addEventListener("mouseenter", (event) => {
                showHeatmapTooltip(event, studentName, dateText, statusText);
            });
            cell.addEventListener("mousemove", positionHeatmapTooltip);
            cell.addEventListener("mouseleave", hideHeatmapTooltip);

            heatmapContainer.appendChild(cell);
        });
    });
}

function updateTrendIndicators(records) {
    const top = [...records]
        .sort((a, b) => normalizePercentage(b.attendancePercentage) - normalizePercentage(a.attendancePercentage))[0];
    const topPrev = top ? state.previousAttendanceMap[String(top.uid)] : null;
    const topCurrent = top ? normalizePercentage(top.attendancePercentage) : 0;
    const delta = Number.isFinite(topPrev) ? topCurrent - topPrev : 0;

    if (topPerformerTrend) {
        if (delta > 0.5) topPerformerTrend.textContent = `↑ Improving (${delta.toFixed(1)}%)`;
        else if (delta < -0.5) topPerformerTrend.textContent = `↓ Declining (${Math.abs(delta).toFixed(1)}%)`;
        else topPerformerTrend.textContent = "→ Stable";
    }

    if (classHealthTrend) {
        const prev = state.trendHistory.length > 1 ? Number(state.trendHistory[state.trendHistory.length - 2].averageAttendance ?? 0) : null;
        const avg = records.length ? records.reduce((sum, x) => sum + normalizePercentage(x.attendancePercentage), 0) / records.length : 0;
        if (prev === null) classHealthTrend.textContent = "→ Stable";
        else if (avg > prev + 0.5) classHealthTrend.textContent = "↑ Improving";
        else if (avg < prev - 0.5) classHealthTrend.textContent = "↓ Declining";
        else classHealthTrend.textContent = "→ Stable";
    }
}

function generateStudentHistorySeries(student) {
    const base = normalizePercentage(student.attendancePercentage);
    const points = [];
    for (let i = 0; i < 8; i += 1) {
        const seed = (Number(student.uid) || 0) * 23 + i * 11;
        const variation = ((seed % 9) - 4) * 1.6;
        points.push(Math.max(0, Math.min(100, base + variation)));
    }
    return points;
}

function openStudentModalByUid(uid) {
    const student = state.filtered.find((item) => String(item.uid) === String(uid));
    if (!student || !studentModal) return;

    const score = normalizePercentage(student.attendancePercentage);
    const previous = state.previousAttendanceMap[String(student.uid)];
    const delta = Number.isFinite(previous) ? score - previous : 0;
    const trend = delta > 0.5 ? "↑ Improving" : delta < -0.5 ? "↓ Declining" : "→ Stable";
    const risk = score < state.threshold - 10 ? "HIGH" : score < state.threshold ? "MEDIUM" : "LOW";
    const status = isDefaulter(student) ? "LOW" : "GOOD";
    const history = generateStudentHistorySeries(student);

    modalStudentTitle.textContent = `${student.name ?? student.uid} (UID ${student.uid})`;
    modalStudentStatus.textContent = `${status} - ${score.toFixed(1)}%`;
    modalStudentTrend.textContent = trend;
    modalStudentRisk.textContent = risk;

    if (studentHistoryChart) studentHistoryChart.destroy();
    if (typeof Chart !== "undefined" && studentHistoryChartCanvas) {
        studentHistoryChart = new Chart(studentHistoryChartCanvas, {
            type: "line",
            data: {
                labels: history.map((_, index) => `Day ${index + 1}`),
                datasets: [{
                    data: history,
                    borderColor: status === "GOOD" ? GOOD_COLOR : LOW_COLOR,
                    backgroundColor: status === "GOOD" ? "rgba(14,142,97,0.15)" : "rgba(203,61,61,0.15)",
                    fill: true,
                    tension: 0.35
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { callback: (value) => `${value}%` }
                    }
                }
            }
        });
    }

    studentModal.classList.remove("hidden");
}

function closeStudentModal() {
    if (studentModal) studentModal.classList.add("hidden");
}

function openPrintPreview() {
    if (!printPreviewModal || !printPreviewContent) return;
    const previewRows = state.filtered.slice(0, 20).map((item) => (
        `<tr><td>${escapeHtml(item.uid)}</td><td>${escapeHtml(item.name)}</td><td>${normalizePercentage(item.attendancePercentage).toFixed(2)}%</td><td>${isDefaulter(item) ? "LOW" : "GOOD"}</td></tr>`
    )).join("");
    printPreviewContent.innerHTML = `
        <table>
            <thead><tr><th>UID</th><th>Name</th><th>Attendance %</th><th>Status</th></tr></thead>
            <tbody>${previewRows || "<tr><td colspan=\"4\">No data</td></tr>"}</tbody>
        </table>
    `;
    printPreviewModal.classList.remove("hidden");
}

function closePrintPreview() {
    if (printPreviewModal) printPreviewModal.classList.add("hidden");
}

async function exportPdfReport() {
    if (!window.jspdf || !window.html2canvas) {
        showToast("error", "PDF libraries failed to load.");
        return;
    }
    const target = document.getElementById("reportsSection");
    if (!target) return;
    const canvas = await html2canvas(target, { scale: 2, useCORS: true });
    const imageData = canvas.toDataURL("image/png");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgHeight = (canvas.height * pageWidth) / canvas.width;
    pdf.addImage(imageData, "PNG", 0, 10, pageWidth, imgHeight);
    pdf.save(`attendance-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    showToast("success", "PDF exported successfully.");
}

function downloadChartImage() {
    const chart = trendChart || barChart || pieChart;
    if (!chart) {
        showToast("warn", "Load report first to download chart image.");
        return;
    }
    const url = chart.toBase64Image();
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-chart-${new Date().toISOString().slice(0, 10)}.png`;
    link.click();
    showToast("success", "Chart image downloaded.");
}

function renderDefaulterAlerts(records) {
    if (!defaulterAlertList) return;
    const defaulters = records.filter((item) => isDefaulter(item)).slice(0, 8);
    defaulterAlertList.innerHTML = "";
    if (!defaulters.length) {
        defaulterAlertList.innerHTML = "<li class=\"history-empty\">No students below threshold.</li>";
        return;
    }

    defaulters.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = `${item.name ?? item.uid} - ${normalizePercentage(item.attendancePercentage).toFixed(1)}%`;
        defaulterAlertList.appendChild(li);
    });

    addNotification(`${defaulters.length} defaulter alerts generated.`, "alert");
}

function renderSmartInsights(records) {
    if (!smartInsightsList) return;
    smartInsightsList.innerHTML = "";

    if (!records.length) {
        smartInsightsList.innerHTML = "<li class=\"history-empty\">Load report to generate insights.</li>";
        return;
    }

    const average = records.reduce((sum, item) => sum + normalizePercentage(item.attendancePercentage), 0) / records.length;
    const defaulterCount = records.filter((item) => isDefaulter(item)).length;
    const prevSnapshot = state.trendHistory.length > 1 ? state.trendHistory[state.trendHistory.length - 2] : null;

    const insights = [];
    if (prevSnapshot) {
        const prevAverage = Number(prevSnapshot.averageAttendance);
        const delta = average - prevAverage;
        if (delta < -0.5) {
            insights.push(`Attendance dropped by ${Math.abs(delta).toFixed(1)}% since last snapshot.`);
        } else if (delta > 0.5) {
            insights.push(`Attendance improved by ${delta.toFixed(1)}% since last snapshot.`);
        } else {
            insights.push("Class performance is stable compared to the previous snapshot.");
        }
    } else {
        insights.push("Need more report snapshots to calculate trend direction.");
    }

    const atRiskCount = records.filter((item) => {
        const attendance = normalizePercentage(item.attendancePercentage);
        return attendance >= state.threshold && attendance < state.threshold + 5;
    }).length;

    insights.push(defaulterCount > 0
        ? `${defaulterCount} students are below threshold (${state.threshold}%).`
        : "No active defaulter alerts right now.");
    insights.push(atRiskCount > 0
        ? `${atRiskCount} students are at risk of becoming defaulters.`
        : "No students currently in the at-risk band.");

    const improvingData = records
        .map((student) => {
            const current = normalizePercentage(student.attendancePercentage);
            const previous = state.previousAttendanceMap[String(student.uid)];
            const delta = Number.isFinite(previous) ? current - previous : 0;
            return { student, delta, current };
        })
        .filter((item) => item.delta > 0)
        .sort((left, right) => right.delta - left.delta)
        .slice(0, 5);

    const improving = improvingData.map((item) => `${item.student.name ?? item.student.uid} (+${item.delta.toFixed(1)}%)`);

    if (improving.length) {
        insights.push(`Top 5 students improving: ${improving.join(", ")}`);
        insights.push(`Top performer improved by ${improvingData[0].delta.toFixed(1)}%.`);
    } else {
        insights.push("No positive student improvement detected since the previous snapshot.");
    }

    insights.forEach((message) => {
        const li = document.createElement("li");
        li.textContent = message;
        smartInsightsList.appendChild(li);
    });
}

function updateAnalytics(records) {
    updateSummaryCards(records);
    renderAttendanceBarChart(records);
    renderAttendancePieChart(records);
    renderAttendanceTrendChart();
    renderSummarySparklines(records);
    renderHeatmap(records);
    updateTrendIndicators(records);
    renderDefaulterAlerts(records);
    renderSmartInsights(records);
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
    renderActiveFilterChips();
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
    setSkeletonLoading(true);
    if (!autoTriggered) loadReportButton.disabled = true;
    try {
        const response = await fetch(`${API_BASE_URL}/api/attendance/report`);
        if (!response.ok) throw new Error(await getErrorMessage(response));
        const reportData = await response.json();
        state.previousAttendanceMap = Object.fromEntries(
            state.raw.map((item) => [String(item.uid), normalizePercentage(item.attendancePercentage)])
        );
        state.raw = Array.isArray(reportData) ? reportData : [];
        state.page = 1;
        if (state.raw.length) {
            pushTrendSnapshot(state.raw);
        }
        setApiStatus("online", "API Connected");
        if (tableControls) tableControls.classList.toggle("hidden", state.raw.length === 0);
        refreshTableAndAnalyticsFromState();
        if (reportUpdatedAt) reportUpdatedAt.textContent = formatNow();
        addNotification(state.raw.length ? "Report refreshed successfully." : "Report loaded with no records.");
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
        addNotification(`Report error: ${message}`, "error");
        if (!silentToast) showToast("error", `Report error: ${message}`);
    } finally {
        setSkeletonLoading(false);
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
    state.filters = { search: "", statuses: { GOOD: true, LOW: true }, min: 0 };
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
    if (statusGoodFilter) statusGoodFilter.checked = true;
    if (statusLowFilter) statusLowFilter.checked = true;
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

function updateUploadModeUI() {
    if (!uploadTypeSelect || !attendanceDateInput) return;
    const isStudentUpload = uploadTypeSelect.value === "students";
    attendanceDateInput.disabled = isStudentUpload;
    if (isStudentUpload) {
        attendanceDateInput.value = "";
    }
}

function setUploadProgress(percent) {
    if (!uploadProgressBar || !uploadProgressText) return;
    uploadProgressBar.style.width = `${percent}%`;
    uploadProgressText.textContent = `${percent}%`;
}

function uploadFileWithProgress(url, formData) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", url);
        xhr.responseType = "json";

        xhr.upload.onprogress = (event) => {
            if (!event.lengthComputable) return;
            const progress = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(progress);
        };

        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.onload = async () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(xhr.response || {});
                return;
            }

            const message = typeof xhr.response === "object" && xhr.response?.message
                ? xhr.response.message
                : `Upload failed with status ${xhr.status}`;
            reject(new Error(message));
        };

        xhr.send(formData);
    });
}

uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideUploadMessage();
    setUploadProgress(0);
    if (uploadProgressWrap) uploadProgressWrap.classList.remove("hidden");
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
    const uploadType = uploadTypeSelect?.value === "students" ? "students" : "attendance";
    const selectedDate = attendanceDateInput?.value?.trim() || "";
    const uploadUrl = uploadType === "students"
        ? `${API_BASE_URL}/api/students/upload`
        : (selectedDate
            ? `${API_BASE_URL}/api/attendance/upload?date=${encodeURIComponent(selectedDate)}`
            : `${API_BASE_URL}/api/attendance/upload`);
    uploadButton.disabled = true;
    uploadLoader.classList.remove("hidden");
    try {
        const result = await uploadFileWithProgress(uploadUrl, formData);
        const successMessage = uploadType === "students"
            ? `Student master uploaded. Total: ${result.total ?? 0}, Inserted: ${result.inserted ?? 0}, Duplicates: ${result.duplicates ?? 0}.`
            : (() => {
                const dateInfo = result.date ? `Date: ${result.date}. ` : "";
                const summary = `Processed: ${result.processed}, Inserted: ${result.inserted}, Duplicates: ${result.duplicates}, Invalid: ${result.invalid}, Unknown Students: ${result.unknownStudents}.`;
                const extra = result.message ? ` ${result.message}` : "";
                return `Upload successful. ${dateInfo}${summary}${extra}`;
            })();

        showUploadMessage("success", successMessage);
        showToast("success", uploadType === "students" ? "Student master uploaded successfully." : "Attendance uploaded successfully.");
        addNotification(uploadType === "students" ? "Student master file uploaded." : "Attendance file uploaded.");
        if (uploadType === "attendance" && result.inserted === 0 && result.duplicates > 0) {
            showToast("warn", "Attendance already uploaded for this date.");
        }
        setApiStatus("online", "API Connected");
        setUploadProgress(100);
        recordUploadHistory(file.name, result, uploadType === "students" ? "Student Master" : (result.date || selectedDate || "Today"));
        fileInput.value = "";
        updateSelectedFileMeta();
        if (state.autoTimer) loadReport({ silentToast: true, autoTriggered: true });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        showUploadMessage("error", message);
        showToast("error", `Upload failed: ${message}`);
        addNotification(`Upload failed: ${message}`, "error");
        setApiStatus("offline", "API Unreachable");
    } finally {
        uploadButton.disabled = false;
        uploadLoader.classList.add("hidden");
        setTimeout(() => {
            if (uploadProgressWrap) uploadProgressWrap.classList.add("hidden");
            setUploadProgress(0);
        }, 500);
    }
});

loadReportButton.addEventListener("click", () => loadReport());
if (themeToggleButton) themeToggleButton.addEventListener("click", toggleTheme);
if (fileInput) fileInput.addEventListener("change", updateSelectedFileMeta);
if (searchInput) searchInput.addEventListener("input", (e) => {
    state.filters.search = e.target.value || "";
    state.page = 1;
    if (state.searchDebounceTimer) clearTimeout(state.searchDebounceTimer);
    state.searchDebounceTimer = setTimeout(() => {
        refreshTableAndAnalyticsFromState();
    }, 220);
});
if (statusGoodFilter) statusGoodFilter.addEventListener("change", () => {
    state.filters.statuses.GOOD = Boolean(statusGoodFilter.checked);
    state.page = 1;
    refreshTableAndAnalyticsFromState();
});
if (statusLowFilter) statusLowFilter.addEventListener("change", () => {
    state.filters.statuses.LOW = Boolean(statusLowFilter.checked);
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
if (clearAllFiltersButton) clearAllFiltersButton.addEventListener("click", resetFilters);
if (exportCsvButton) exportCsvButton.addEventListener("click", exportFilteredCsv);
if (exportJsonButton) exportJsonButton.addEventListener("click", exportFilteredJson);
if (exportPdfButton) exportPdfButton.addEventListener("click", exportPdfReport);
if (downloadChartButton) downloadChartButton.addEventListener("click", downloadChartImage);
if (copySummaryButton) copySummaryButton.addEventListener("click", copyFilteredSummary);
if (previewPrintButton) previewPrintButton.addEventListener("click", openPrintPreview);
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
if (uploadTypeSelect) uploadTypeSelect.addEventListener("change", updateUploadModeUI);

if (uploadDropzone) {
    uploadDropzone.addEventListener("click", () => fileInput.click());
    uploadDropzone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            fileInput.click();
        }
    });
    ["dragenter", "dragover"].forEach((eventName) => {
        uploadDropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            uploadDropzone.classList.add("drag-active");
        });
    });
    ["dragleave", "drop"].forEach((eventName) => {
        uploadDropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            uploadDropzone.classList.remove("drag-active");
        });
    });
    uploadDropzone.addEventListener("drop", (event) => {
        const droppedFiles = event.dataTransfer?.files;
        if (droppedFiles && droppedFiles.length) {
            try {
                fileInput.files = droppedFiles;
            } catch (_err) {
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(droppedFiles[0]);
                fileInput.files = dataTransfer.files;
            }
            updateSelectedFileMeta();
        }
    });
}

if (savePresetButton) savePresetButton.addEventListener("click", saveCurrentPreset);
if (applyPresetButton) applyPresetButton.addEventListener("click", applySelectedPreset);
if (deletePresetButton) deletePresetButton.addEventListener("click", deleteSelectedPreset);
if (clearHistoryButton) clearHistoryButton.addEventListener("click", clearUploadHistory);

if (notificationBellButton) {
    notificationBellButton.addEventListener("click", () => {
        notificationPanel.classList.toggle("hidden");
    });
}
if (clearNotificationsButton) clearNotificationsButton.addEventListener("click", clearNotifications);

if (thresholdSlider) {
    thresholdSlider.addEventListener("input", (event) => {
        const value = Number(event.target.value || 75);
        state.threshold = Number.isFinite(value) ? value : 75;
        if (thresholdValue) thresholdValue.textContent = `${state.threshold}%`;
        localStorage.setItem(THRESHOLD_KEY, String(state.threshold));
        refreshTableAndAnalyticsFromState();
    });
}

if (themeColorPicker) {
    themeColorPicker.addEventListener("input", (event) => {
        applyAccentColor(event.target.value || "#0f84d8");
    });
}

if (animationsToggle) {
    animationsToggle.addEventListener("change", (event) => {
        state.animationsEnabled = Boolean(event.target.checked);
        document.body.classList.toggle("no-animations", !state.animationsEnabled);
        localStorage.setItem("faculty_assist_anim", state.animationsEnabled ? "on" : "off");
        initializeParticles();
    });
}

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

if (reportTableBody) {
    reportTableBody.addEventListener("click", (event) => {
        const row = event.target.closest("tr");
        if (!row) return;
        const uidCell = row.querySelector(".col-uid");
        if (!uidCell) return;
        openStudentModalByUid(uidCell.textContent.trim());
    });
}

if (closeStudentModalButton) closeStudentModalButton.addEventListener("click", closeStudentModal);
if (closePrintPreviewButton) closePrintPreviewButton.addEventListener("click", closePrintPreview);
if (printNowButton) {
    printNowButton.addEventListener("click", () => {
        closePrintPreview();
        window.print();
    });
}

document.addEventListener("click", (event) => {
    const notificationClickOutside = notificationPanel
        && !notificationPanel.contains(event.target)
        && !notificationBellButton?.contains(event.target);
    if (notificationClickOutside) {
        notificationPanel.classList.add("hidden");
    }

    const closeModal = event.target.closest("[data-close-modal=\"true\"]");
    if (closeModal) closeStudentModal();

    const closePreview = event.target.closest("[data-close-print-preview=\"true\"]");
    if (closePreview) closePrintPreview();
});

window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeStudentModal();
        closePrintPreview();
        if (notificationPanel) notificationPanel.classList.add("hidden");
        return;
    }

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

sideLinks.forEach((link) => {
    link.addEventListener("click", () => {
        const targetId = link.dataset.navTarget;
        const section = document.getElementById(targetId);
        if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
            section.classList.add("section-focus");
            setTimeout(() => section.classList.remove("section-focus"), 520);
        }
        document.body.classList.remove("sidebar-open");
    });
});

if (sidebarToggleButton) {
    sidebarToggleButton.addEventListener("click", () => {
        document.body.classList.toggle("sidebar-open");
    });
}

window.addEventListener("scroll", updateNavActiveState);

initializeTheme();
loadAccentColor();
loadAnimationPreference();
loadThresholdFromStorage();
updateSelectedFileMeta();
updateUploadModeUI();
loadUploadHistoryFromStorage();
renderUploadHistory();
loadTrendHistoryFromStorage();
loadPresetsFromStorage();
renderPresetOptions();
syncColumnToggleInputs();
applyColumnVisibility();
renderActiveFilterChips();
renderNotifications();
initializeRippleButtons();
initializeParticles();
updateNavActiveState();
checkBackendConnection(true);
setInterval(() => checkBackendConnection(true), 120000);
