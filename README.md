# SnapText — Instant Screenshot to Text Chrome Extension

An instant screenshot-to-text Chrome Extension (Manifest V3) powered by a Java, Spring Boot, and Tess4J (Tesseract OCR) REST API.

Designed and developed by **[Siva](https://github.com/imsiva03)**.

![Java](https://img.shields.io/badge/Java-17%2B-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Tess4J](https://img.shields.io/badge/Tess4J-5.12.0-4B8BBE?style=for-the-badge)
![Tesseract OCR](https://img.shields.io/badge/Tesseract-OCR-2E7D32?style=for-the-badge)
![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Maven](https://img.shields.io/badge/Maven-Build-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [API Endpoints](#api-endpoints)
- [Installation and Setup](#installation-and-setup)
- [Configuration](#configuration)
- [Testing and Production Build](#testing-and-production-build)
- [Limitations](#limitations)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [Author](#author)

---

## Project Overview

SnapText is a desktop-assisted browser utility that extracts text instantly from non-selectable visual content—such as webpage images, paused video frames, canvas graphics, Windows Snipping Tool captures, and saved local image files.

Users can trigger an area-selection overlay inside any browser tab using `Ctrl + Shift + X`, paste a Windows screenshot (`Win + Shift + S`) into the extension popup, or drop any PC image file into the dedicated SnapText workspace.

The cropped or uploaded image is sent to a local Spring Boot REST API backed by Tess4J and Tesseract OCR, and the extracted text is returned as JSON, automatically copied to the system clipboard, and displayed in the extension UI.

## Project Objectives

- Extract text reliably from images, screenshots, and non-selectable webpage regions.
- Build a clean Chrome Extension following Manifest V3 best practices.
- Implement a decoupled Controller → Service REST architecture with Spring Boot.
- Integrate native Tesseract OCR in Java using Tess4J with thread-safe execution.
- Support high-DPI (`devicePixelRatio`) screen cropping for sharp OCR accuracy.
- Keep OCR processing 100% local for privacy and low latency without cloud API dependencies.

---

## Key Features

### Chrome Extension Module

- Global keyboard shortcut (`Ctrl + Shift + X` / `Command + Shift + X` on macOS)
- Visible browser tab capture via `chrome.tabs.captureVisibleTab`
- Interactive drag-to-select area overlay (`Esc` to cancel)
- High-DPI (`window.devicePixelRatio`) canvas image cropping
- Direct clipboard screenshot pasting (`Win + Shift + S` → `Ctrl + V` or **Paste Snip**)
- Dedicated PC image OCR page (`upload.html`) with file picker, drag-and-drop, and live preview
- Format normalization (PNG, JPEG, WebP, BMP, GIF → PNG)
- Automatic clipboard copy with toast notifications
- Persistent last-extracted result in `chrome.storage.local`

### Backend OCR Module

- Layered Controller → Service architecture (`OcrController` → `OcrService`)
- Multipart image upload endpoint (`POST /api/ocr/extract`)
- Health check endpoint (`GET /api/ocr/health`)
- Thread-safe `ThreadLocal<ITesseract>` OCR engine handling
- Input validation for empty or unreadable image files
- Structured JSON responses and error handling
- CORS support for Chrome Extension requests

---

## Technology Stack

<<<<<<< HEAD
| Layer              | Technology                         | Purpose                                                 |
| ------------------ | ---------------------------------- | ------------------------------------------------------- |
| Extension Platform | Chrome Manifest V3                 | Extension lifecycle, commands, scripting, and storage   |
| Extension Frontend | HTML5, CSS3, JavaScript            | Overlay UI, popup interface, and PC image upload page   |
| Image Processing   | HTML5 Canvas & `createImageBitmap` | High-DPI cropping and PNG normalization                 |
| Backend Language   | Java 17+                           | Server-side application logic                           |
| Backend Framework  | Spring Boot 3.3.5 (Spring Web)     | Embedded Tomcat server and REST API endpoints           |
| OCR Wrapper        | Tess4J 5.12.0                      | JNA bridge from Java to native Tesseract OCR            |
| OCR Engine         | Tesseract OCR                      | Local optical character recognition (`eng` traineddata) |
| Backend Build Tool | Apache Maven                       | Dependency management, testing, and JAR packaging       |
| Testing            | Spring Boot Test & MockMvc         | Automated REST API and OCR integration tests            |
=======
| Layer | Technology | Purpose |
| --- | --- | --- |
| Extension Platform | Chrome Manifest V3 | Extension lifecycle, commands, scripting, and storage |
| Extension Frontend | HTML5, CSS3, JavaScript | Overlay UI, popup interface, and PC image upload page |
| Image Processing | HTML5 Canvas & `createImageBitmap` | High-DPI cropping and PNG normalization |
| Backend Language | Java 17+ | Server-side application logic |
| Backend Framework | Spring Boot 3.3.5 (Spring Web) | Embedded Tomcat server and REST API endpoints |
| OCR Wrapper | Tess4J 5.12.0 | JNA bridge from Java to native Tesseract OCR |
| OCR Engine | Tesseract OCR | Local optical character recognition (`eng` traineddata) |
| Backend Build Tool | Apache Maven | Dependency management, testing, and JAR packaging |
| Testing | Spring Boot Test & MockMvc | Automated REST API and OCR integration tests |
>>>>>>> 698240b39b060b58302c4376451fca421387c389

---

## System Architecture

SnapText follows a decoupled client-server architecture consisting of:

1. **Chrome Extension Layer** (Capture, Selection, Cropping, Clipboard & UI)
2. **REST API Controller Layer** (HTTP Multipart Handling & JSON Responses)
3. **OCR Service Layer** (Image Decoding & Tess4J / Tesseract Execution)

```mermaid
flowchart TD
    A["User (Tab Shortcut / Windows Snip / PC Image)"] --> B["Chrome Extension (Manifest V3)"]
    B -->|"Capture & Crop or Normalize to PNG"| C["Service Worker (background.js)"]
    C -->|"POST /api/ocr/extract (multipart/form-data)"| D["OcrController (Spring Web)"]
    D --> E["OcrService (Validation & ImageIO)"]
    E --> F["Tess4J (ThreadLocal ITesseract)"]
    F --> G["Tesseract OCR Engine (tessdata)"]
    G -->|"JSON Response"| C
    C --> H["chrome.storage.local & Clipboard"]
    H --> I["Extension Popup / Upload UI"]
```

### Chrome Extension Layer

Handles tab capture, rendering the selection overlay, cropping at native display scaling (`devicePixelRatio`), normalizing pasted/uploaded PC images, invoking the local REST API, and copying extracted text to the clipboard.

### REST API & Service Layer

`OcrController` receives `multipart/form-data` image uploads and delegates to `OcrService`, which validates the image stream via `ImageIO.read` and runs OCR through a `ThreadLocal<ITesseract>` instance configured with local `tessdata`.

---

## Project Structure

```text
snaptext/
│
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/snaptext/
│       │   │   ├── controller/
│       │   │   │   └── OcrController.java
│       │   │   ├── service/
│       │   │   │   └── OcrService.java
│       │   │   └── SnapTextApplication.java
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           └── java/com/snaptext/controller/
│               └── OcrControllerTest.java
│
├── extension/
│   ├── manifest.json
│   ├── background.js
│   ├── overlay.js
│   ├── overlay.css
│   ├── ocr-client.js
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   ├── upload.html
│   └── upload.js
│
├── .gitignore
└── README.md
```

### Backend File Responsibilities

<<<<<<< HEAD
| File                       | Responsibility                                                       |
| -------------------------- | -------------------------------------------------------------------- |
| `SnapTextApplication.java` | Spring Boot application entry point                                  |
| `OcrController.java`       | Exposes `/api/ocr/health` and `/api/ocr/extract` endpoints           |
| `OcrService.java`          | Decodes uploaded images and executes Tesseract OCR via Tess4J        |
| `application.properties`   | Configures server port, multipart upload limits, and Tesseract paths |
| `OcrControllerTest.java`   | MockMvc tests verifying health, validation, and real OCR output      |

### Extension File Responsibilities

| File                                    | Responsibility                                                         |
| --------------------------------------- | ---------------------------------------------------------------------- |
| `manifest.json`                         | Manifest V3 permissions, host access, and `Ctrl+Shift+X` command       |
| `background.js`                         | Service worker coordinating tab capture, API calls, and storage        |
| `overlay.js` / `overlay.css`            | Full-viewport drag-to-select overlay, DPI-aware crop, and toast alerts |
| `ocr-client.js`                         | Shared PNG normalization and clipboard image helpers                   |
| `popup.html` / `popup.css` / `popup.js` | Popup UI for tab capture, snip paste, viewing, and copying text        |
| `upload.html` / `upload.js`             | Full-tab workspace for PC image browsing, drag-and-drop, and preview   |
=======
| File | Responsibility |
| --- | --- |
| `SnapTextApplication.java` | Spring Boot application entry point |
| `OcrController.java` | Exposes `/api/ocr/health` and `/api/ocr/extract` endpoints |
| `OcrService.java` | Decodes uploaded images and executes Tesseract OCR via Tess4J |
| `application.properties` | Configures server port, multipart upload limits, and Tesseract paths |
| `OcrControllerTest.java` | MockMvc tests verifying health, validation, and real OCR output |

### Extension File Responsibilities

| File | Responsibility |
| --- | --- |
| `manifest.json` | Manifest V3 permissions, host access, and `Ctrl+Shift+X` command |
| `background.js` | Service worker coordinating tab capture, API calls, and storage |
| `overlay.js` / `overlay.css` | Full-viewport drag-to-select overlay, DPI-aware crop, and toast alerts |
| `ocr-client.js` | Shared PNG normalization and clipboard image helpers |
| `popup.html` / `popup.css` / `popup.js` | Popup UI for tab capture, snip paste, viewing, and copying text |
| `upload.html` / `upload.js` | Full-tab workspace for PC image browsing, drag-and-drop, and preview |
>>>>>>> 698240b39b060b58302c4376451fca421387c389

---

## Application Workflow

### Webpage & PC Image OCR Workflow

```mermaid
flowchart TD
    A["Trigger SnapText"] --> B{"Source Type"}
    B -->|"Ctrl+Shift+X on Webpage"| C["Capture Visible Tab"]
    C --> D["Drag Selection Box"]
    D --> E["Crop Region on Canvas"]
    B -->|"Win+Shift+S Screenshot"| F["Paste in Popup or Upload Page"]
    B -->|"Local Image File"| G["Browse or Drag & Drop in upload.html"]
    F --> H["Normalize Image to PNG"]
    G --> H
    E --> I["Send Image to POST /api/ocr/extract"]
    H --> I
    I --> J["Tess4J + Tesseract Extracts Text"]
    J --> K["Return JSON Response"]
    K --> L["Auto-Copy Text to Clipboard & Show in Popup"]
```

### OCR Processing Pipeline

When an image is submitted, the backend:

1. Receives the `image` multipart upload at `POST /api/ocr/extract`.
2. Validates that the file is non-empty and decodable via `ImageIO.read`.
3. Acquires the thread-local `ITesseract` instance configured with `tesseract.datapath` and `tesseract.language`.
4. Executes `doOCR(image)` and trims the extracted text.
5. Returns `{"success": true, "text": "..."}` as JSON.

---

## API Endpoints

<<<<<<< HEAD
| Method | Endpoint           | Content-Type                    | Description                                            |
| ------ | ------------------ | ------------------------------- | ------------------------------------------------------ |
| `GET`  | `/api/ocr/health`  | `application/json`              | Returns `{"status": "ok"}` when the backend is running |
| `POST` | `/api/ocr/extract` | `multipart/form-data` (`image`) | Extracts text from an uploaded image and returns JSON  |
=======
| Method | Endpoint | Content-Type | Description |
| --- | --- | --- | --- |
| `GET` | `/api/ocr/health` | `application/json` | Returns `{"status": "ok"}` when the backend is running |
| `POST` | `/api/ocr/extract` | `multipart/form-data` (`image`) | Extracts text from an uploaded image and returns JSON |
>>>>>>> 698240b39b060b58302c4376451fca421387c389

### Example Request

```bash
curl -F "image=@sample.png" http://localhost:8080/api/ocr/extract
```

### Example Response

```json
{
  "success": true,
  "text": "Extracted text from your screenshot"
}
```

---

## Installation and Setup

Follow the instructions below to run SnapText on your local machine.

### Prerequisites

Ensure the following software is installed:

- [Java JDK 17+](https://www.oracle.com/java/technologies/downloads/)
- [Apache Maven](https://maven.apache.org/download.cgi)
- [Tesseract OCR for Windows](https://github.com/UB-Mannheim/tesseract/wiki) (default path: `C:\Program Files\Tesseract-OCR`)
- [Google Chrome](https://www.google.com/chrome/)
- [Git](https://git-scm.com/downloads)

Verify the installations:

```powershell
java -version
mvn -version
git --version
```

### Step 1 — Clone the Repository

```bash
git clone https://github.com/imsiva03/SnapText.git
cd SnapText
```

### Step 2 — Start the Backend

Open a terminal in the project root:

```powershell
mvn -f backend/pom.xml spring-boot:run
```

The backend will run at:

http://localhost:8080

Verify it by opening:

http://localhost:8080/api/ocr/health

### Step 3 — Load the Chrome Extension

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the `extension/` folder inside `SnapText`.
<<<<<<< HEAD
4. _(Optional)_ Pin **SnapText** to the Chrome toolbar and verify `Ctrl + Shift + X` under `chrome://extensions/shortcuts`.
=======
4. *(Optional)* Pin **SnapText** to the Chrome toolbar and verify `Ctrl + Shift + X` under `chrome://extensions/shortcuts`.
>>>>>>> 698240b39b060b58302c4376451fca421387c389

### Step 4 — Capture and Extract Text

- **Webpage / Video / Image in Chrome:** Press **`Ctrl + Shift + X`**, drag over any region, and release to copy the text automatically.
- **Windows Snipping Tool (`Win + Shift + S`):** Take a snip, open the **SnapText** popup, and click **Paste Snip (Ctrl+V)**.
- **Image Files on Your PC:** Open the **SnapText** popup → **Open PC Image** → choose or drag-and-drop any image file.

---

## Configuration

Backend settings are defined in:

```text
backend/src/main/resources/application.properties
```

<<<<<<< HEAD
| Property                                    | Default Value                             | Description                                   |
| ------------------------------------------- | ----------------------------------------- | --------------------------------------------- |
| `server.port`                               | `8080`                                    | Spring Boot HTTP server port                  |
| `spring.servlet.multipart.max-file-size`    | `10MB`                                    | Maximum allowed uploaded image size           |
| `spring.servlet.multipart.max-request-size` | `10MB`                                    | Maximum multipart request size                |
| `tesseract.datapath`                        | `C:/Program Files/Tesseract-OCR/tessdata` | Directory containing Tesseract language files |
| `tesseract.language`                        | `eng`                                     | Default OCR language                          |
=======
| Property | Default Value | Description |
| --- | --- | --- |
| `server.port` | `8080` | Spring Boot HTTP server port |
| `spring.servlet.multipart.max-file-size` | `10MB` | Maximum allowed uploaded image size |
| `spring.servlet.multipart.max-request-size` | `10MB` | Maximum multipart request size |
| `tesseract.datapath` | `C:/Program Files/Tesseract-OCR/tessdata` | Directory containing Tesseract language files |
| `tesseract.language` | `eng` | Default OCR language |
>>>>>>> 698240b39b060b58302c4376451fca421387c389

---

## Testing and Production Build

### Run Backend Tests

```powershell
mvn -f backend/pom.xml test
```

### Package Runnable JAR

```powershell
mvn -f backend/pom.xml clean package
```

The packaged JAR will be generated in:

```text
backend/target/snaptext-backend-0.1.0.jar
```

Run it directly with:

```powershell
java -jar backend/target/snaptext-backend-0.1.0.jar
```

---

## Limitations

- Requires the local Spring Boot backend (`http://localhost:8080`) and Tesseract OCR installation to be running on the host machine.
- Chrome restricts extensions from injecting overlays onto internal browser pages (`chrome://`, Chrome Web Store, and the default New Tab page); use **Paste Snip** or **Open PC Image** for external screenshots.
- Currently configured for English (`eng`) OCR out of the box unless additional `.traineddata` files are added to `tessdata`.
- Very small or low-contrast fonts may require zooming in before capture for optimal Tesseract accuracy.

---

## Future Enhancements

- [ ] Multiple language recognition selector (`eng`, `tam`, `hin`, etc.)
- [ ] OCR extraction history with search and export
- [ ] Image preprocessing (upscaling, grayscale, thresholding) for low-DPI text
- [ ] Full-page scrolling text extraction
- [ ] Direct PDF and multi-image batch OCR support
- [ ] Right-click context menu ("Extract text with SnapText") on webpage images
- [ ] Standalone Windows desktop tray app integration

---

## Contributing

Feedback, suggestions, and bug reports are welcome.

Issues can be reported through the [GitHub Issues](https://github.com/imsiva03/SnapText/issues) page.

---

## License

No explicit software license is currently specified.
Please contact the author regarding reuse or redistribution.

---

## Author

### Sivasankaran

**Software Developer | Full-Stack Development**

Designed and developed SnapText to combine browser automation (Chrome Manifest V3) with a clean Java / Spring Boot REST backend and local Tesseract OCR processing.

[![GitHub](https://img.shields.io/badge/GitHub-imsiva03-181717?style=for-the-badge&logo=github)](https://github.com/imsiva03)

---

If you find this project useful, consider giving the repository a star.

**Designed and Developed by Sivasankaran**
