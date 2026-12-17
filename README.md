# SnapText

Instant screenshot-to-text Chrome extension (Manifest V3) backed by a Spring Boot + Tess4J (Tesseract OCR) REST API.

## Tech Stack

### Backend
- **Java** (17+)
- **Spring Boot** (`3.3.5`)
- **Spring Web** (REST Controller & Multipart Upload)
- **Tess4J** (`5.12.0`)
- **Tesseract OCR**
- **Maven**

### Frontend / Chrome Extension
- **JavaScript** (ES2022+)
- **HTML5**
- **CSS3**
- **Chrome Extension Manifest V3**

## Architecture

```
Chrome Extension (Ctrl+Shift+X / Paste Snip / PC Image)
  → Screenshot Capture & Area Selection / Image Normalization
  → Spring Boot REST API (POST /api/ocr/extract)
  → Tess4J → Tesseract OCR
  → JSON Response → Clipboard & Extension Popup
```

## Project Structure

- `backend/` — Spring Boot REST API (`OcrController` → `OcrService`) using Tess4J & Tesseract OCR
- `extension/` — Chrome Extension (Manifest V3) with area-selection overlay (`Ctrl+Shift+X`), PC image upload/dropzone, clipboard snip paste (`Ctrl+V`), and popup UI

## Prerequisites

- Java 17+
- Maven
- [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) installed at `C:\Program Files\Tesseract-OCR` (update `tesseract.datapath` in `backend/src/main/resources/application.properties` if installed elsewhere)
- Google Chrome

## Running the Backend

```powershell
mvn -f backend/pom.xml spring-boot:run
```

Verify at `http://localhost:8080/api/ocr/health` (`{"status":"ok"}`).

## Loading the Chrome Extension

1. Open `chrome://extensions` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select `extension/`.
3. Press `Ctrl + Shift + X` on any webpage to capture and extract text, or click the SnapText icon to paste a Windows Snipping Tool screenshot (`Win + Shift + S`) or open a local image file.
