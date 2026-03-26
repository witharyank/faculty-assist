# Student Attendance Management System

A full-stack attendance platform that helps teachers upload daily attendance from Excel, track student presence over time, and visualize trends through a dashboard.

## Overview

Managing attendance manually is error-prone and time-consuming, especially for repeated daily uploads.  
This system solves that by providing:

- A backend API to ingest attendance Excel files and store records reliably.
- Duplicate protection for the same student on the same date.
- A frontend dashboard to view reports, analytics charts, and defaulters.

Real-world use case:

- Faculty can upload one attendance sheet per day.
- The system validates data, prevents duplicate day entries, and computes attendance metrics.
- Admins can quickly identify low-attendance students for intervention.

## Features

- Excel upload for daily attendance (`.xlsx`)
- Daily attendance tracking by student UID + date
- Duplicate prevention for same UID on same date
- Attendance report generation from persisted records
- Interactive dashboard with:
  - Bar chart (attendance percentage per student)
  - Pie chart (GOOD vs LOW attendance split)
- Defaulter detection (`< 75%`) with row highlighting

## Tech Stack

- Java
- Spring Boot
- SQLite
- Maven
- HTML
- CSS
- Vanilla JavaScript
- Chart.js

## Project Structure

```text
faculty assist/
+-- src/
|   +-- main/
|       +-- java/com/facultyassist/attendance/
|       |   +-- config/
|       |   +-- controller/
|       |   +-- exception/
|       |   +-- model/
|       |   +-- reader/
|       |   +-- repository/
|       |   +-- util/
|       |   +-- AttendanceService.java
|       |   +-- StudentService.java
|       +-- resources/
|           +-- application.properties
+-- index.html
+-- style.css
+-- script.js
+-- pom.xml
+-- schema.sql
+-- Dockerfile
```

## API Endpoints

Base URL (local): `http://localhost:8080`

### 1. Upload Attendance Excel

`POST /api/attendance/upload`

Query param (optional):

- `date` in `YYYY-MM-DD` format  
  Example: `/api/attendance/upload?date=2026-03-27`

Content type:

- `multipart/form-data`
- Field name: `file`

Example request (cURL):

```bash
curl -X POST "http://localhost:8080/api/attendance/upload?date=2026-03-27" \
  -F "file=@attendance.xlsx"
```

Example response:

```json
{
  "date": "2026-03-27",
  "processed": 50,
  "inserted": 50,
  "duplicates": 0,
  "invalid": 0,
  "unknownStudents": 0,
  "message": "Attendance upload completed successfully."
}
```

### 2. Get Attendance Report

`GET /api/attendance/report`

Example request (cURL):

```bash
curl "http://localhost:8080/api/attendance/report"
```

Example response:

```json
[
  {
    "uid": 1,
    "name": "Student1",
    "presentDays": 5,
    "absentDays": 2,
    "totalDays": 7,
    "attendancePercentage": 71.4,
    "attendanceStatus": "LOW"
  }
]
```

## Setup Instructions

### Prerequisites

- Java 17+ (recommended)
- Maven 3.9+
- Git

### Run Locally

1. Clone the repository:

```bash
git clone <your-repository-url>
cd "faculty assist"
```

2. Build the backend:

```bash
mvn clean install
```

3. Start Spring Boot app:

```bash
mvn spring-boot:run
```

4. Open frontend:

- Open `index.html` in your browser.
- Ensure backend is running on `http://localhost:8080`.

## Usage Flow

1. Select attendance Excel file (`.xlsx`).
2. Optionally choose date (if empty, backend uses current date).
3. Click **Upload File**.
4. Click **Load Report**.
5. View:
   - Summary cards (total students, average attendance, defaulters)
   - Attendance table
   - Bar chart and pie chart

## Screenshots

![Dashboard Screenshot](./assets/dashboard.png)

## Deployment Guide

### Local Deployment

```bash
mvn clean install
mvn spring-boot:run
```

Application URLs:

- Backend API: `http://localhost:8080`
- Frontend: open `index.html`

### Production Deployment (Free)

#### Option 1: Render (Backend)

1. Push code to GitHub.
2. Log in to [Render](https://render.com).
3. Create **New Web Service** and connect your GitHub repo.
4. Use:
   - Build command: `mvn clean install`
   - Start command: `java -jar target/*.jar`
5. Deploy and copy your generated backend URL.

#### Option 2: Railway (Backend)

1. Push code to GitHub.
2. Log in to [Railway](https://railway.app).
3. Create a new project and connect your repo.
4. Railway auto-detects Maven/Spring Boot and deploys.
5. Copy the generated backend URL.

#### Option 3: Static Frontend Hosting

Host frontend files (`index.html`, `style.css`, `script.js`) on:

- [Netlify](https://www.netlify.com)
- [GitHub Pages](https://pages.github.com)

### Backend URL Configuration for Frontend

After backend deployment, update API base URL in `script.js`:

```javascript
const API_BASE_URL = "https://your-backend-domain.com";
```

Then redeploy frontend.

## Future Improvements

- Role-based login system (Admin/Faculty)
- Export reports to PDF/Excel
- Cloud database migration and monitoring
- Email/SMS alerts for defaulters

## Author

- Kumar Aryan
