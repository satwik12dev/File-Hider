<div align="center">

# CypherVault

### *Zero-Knowledge Encrypted File Hider, Forensic Disk Wiper & Universal Vault Viewer*

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-24-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)

<p align="center">
  <b>CypherVault</b> is a full-stack secure file hiding platform built with <b>React 19 + Vite</b> on the frontend and <b>Spring Boot 3.4 + MySQL</b> on the backend. Files are encrypted on the fly with <b>AES-256-GCM</b>, persisted inside a MySQL vault enclave, and forensically overwritten + unlinked from the host PC disk until passwordless OTP-authenticated restoration.
</p>

[Features](#-key-features) • [Architecture](#-system-architecture) • [Project Structure](#-project-structure) • [Backend Setup](#-backend-setup-spring-boot) • [Frontend Setup](#-frontend-setup-react--vite) • [REST API Reference](#-rest-api-reference)

</div>

---

## Key Features

### Frontend (`React 19` + `Vite 8`)
- **Modern Landing Page (`GuestHero.jsx`)**: Sticky frosted navigation bar, hero showcase, 4-step interactive concealment workflow simulator, architectural security cards, deep navy guarantee banner, and FAQ accordion.
- **Full-Screen Passwordless Authentication (`AuthPage.jsx`)**: Edge-to-edge split-screen Login & Sign Up with **zero passwords** and **manual 4-digit email OTP entry** (OTP codes are never exposed on screen).
- **Minimal Full-Screen Dashboard (`Dashboard.jsx`)**:
  - Clean top navbar layout (no sidebar) locked to `100vh` with zero outer over-scrolling.
  - Real-time metrics calculated from your actual hidden files: **Hidden Files Count**, **Memory Used**, and **Storage Available** against a **2 GB per-account demo quota**.
  - **Hide & Wipe Flows**: Drag-and-drop / file picker upload with PC path confirmation, plus **Direct Local Path Wipe**.
- **Universal File Previewer (`PreviewModal.jsx`)**: View *any* file format directly inside the vault:
  - **PDF**: Embedded PDF viewer.
  - **Images / Audio / Video**: Decrypted media playback with zoom controls.
  - **Text / Code / Config / Logs**: Scrollable syntax-friendly viewer (auto-detects printable UTF-8 content).
  - **Binary / Office / Archives / Unknown Formats**: Decrypted Binary Hex + ASCII Inspector alongside one-click full-file download.
- **Clean Logout Screen (`LoggedOutScreen.jsx`)**: Dedicated session termination confirmation with one-click re-login.
- **Offline Enclave Fallback (`services/api.js`)**: Graceful `localStorage` fallback when testing the UI without a running backend.

### Backend (`Spring Boot 3.4` + `MySQL 8`)
- **AES-256-GCM Authenticated Encryption (`AesEncryptionService`)**: Unique IV generation per asset with SHA-256 checksum verification.
- **Forensic Disk Sanitization (`VaultService.wipeFileFromDisk`)**: Strips Windows attributes (`attrib -r -s -h`), performs zero-byte sector overwrites via `RandomAccessFile`, and unlinks files from disk (including OneDrive Desktop/Documents resolution).
- **Zero-Password OTP & Stateless JWT (`AuthController`, `OtpService`, `JwtService`)**: Asynchronous Gmail SMTP OTP dispatch with 60-second rate-limiting and HMAC-SHA256 JWT bearer authentication.
- **Reversible Restoration & Streaming (`VaultFileController`)**: Decrypts and restores files back to their original local PC path or streams decrypted bytes inline/as attachments.

---

## System Architecture

```mermaid
flowchart LR
    Client["Frontend (React 19 + Vite)<br/>http://localhost:3000"]
    Proxy["Vite Dev Proxy<br/>/api -> :8080"]
    Security["Spring Security<br/>JwtAuthenticationFilter"]
    Auth["AuthController<br/>/api/auth/*"]
    Vault["VaultFileController<br/>/api/files/*"]
    Crypto["AesEncryptionService<br/>AES-256-GCM"]
    DB[("MySQL 8<br/>FileHider DB")]
    Disk["Host PC Disk<br/>Forensic Wipe & Restore"]
    Mail["Gmail SMTP<br/>Async OTP Delivery"]

    Client --> Proxy --> Security
    Security --> Auth
    Security --> Vault
    Auth --> Mail
    Auth --> DB
    Vault --> Crypto
    Vault --> DB
    Vault --> Disk
```

---

## Project Structure

```text
FileHiderApp/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/filehider/
│       │   │   ├── FileHiderApplication.java
│       │   │   ├── config/          # SecurityConfig, CorsConfig, AsyncConfig, OpenApiConfig
│       │   │   ├── controller/      # AuthController, VaultFileController, HealthController
│       │   │   ├── dto/             # ApiResponse, AuthRequest, FileResponseDto, HidePathRequest, etc.
│       │   │   ├── entity/          # User, VaultFile
│       │   │   ├── exception/       # GlobalExceptionHandler, ResourceNotFoundException
│       │   │   ├── repository/      # UserRepository, VaultFileRepository
│       │   │   ├── security/        # AesEncryptionService, JwtService, JwtAuthenticationFilter
│       │   │   └── service/         # OtpService, UserService, VaultService
│       │   └── resources/
│       │       └── application.properties
│       └── test/java/com/filehider/ # Unit & service tests (H2 in-memory DB)
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js               # Port 3000 + /api proxy to :8080
    └── src/
        ├── App.jsx                  # Route/view orchestration & modals
        ├── index.css                # CypherVault navy/slate design tokens & styles
        ├── services/
        │   └── api.js               # REST client + JWT headers + offline fallback
        └── components/
            ├── Logo.jsx             # CypherVault SVG shield emblem
            ├── GuestHero.jsx        # Landing page + interactive 4-step demo + FAQ
            ├── AuthPage.jsx         # Full-screen split Login/Signup + manual OTP
            ├── Dashboard.jsx        # Full-screen minimal vault dashboard (2 GB quota)
            ├── PreviewModal.jsx     # Universal file viewer + hex inspector
            ├── ConfirmUnhideModal.jsx
            ├── LoggedOutScreen.jsx
            └── ui/                  # Toast notifications & base UI primitives
```

---

## Prerequisites

- **Java JDK 24** (configured in `backend/pom.xml`)
- **Apache Maven 3.9+**
- **MySQL 8.0+** running on `localhost:3306`
- **Node.js 18+** & **npm**

---

## Backend Setup (Spring Boot)

1. **Navigate to the backend directory**:
   ```powershell
   cd backend
   ```

2. **Configure environment / `application.properties`** (`backend/src/main/resources/application.properties`):
   - Default server port: `8080`
   - Default datasource: `jdbc:mysql://localhost:3306/FileHider?createDatabaseIfNotExist=true`
   - Optional environment overrides: `PORT`, `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MAIL_USERNAME`, `MAIL_PASSWORD`.

3. **Run the Spring Boot server**:
   ```powershell
   mvn spring-boot:run
   ```
   Backend will start on `http://localhost:8080`.
   - Health check: `GET http://localhost:8080/api/health`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`

4. **Run backend tests**:
   ```powershell
   mvn test
   ```

---

## Frontend Setup (React + Vite)

1. **Navigate to the frontend directory**:
   ```powershell
   cd frontend
   ```

2. **Install dependencies**:
   ```powershell
   npm install
   ```

3. **Start the development server** (Port `3000`, proxies `/api/*` to `http://127.0.0.1:8080`):
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Build & lint for production**:
   ```powershell
   npm run build
   npm run lint
   ```

---

## REST API Reference

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service status (`UP`) and timestamp |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Public | Generates 4-digit OTP and dispatches asynchronously via email (60s cooldown) |
| `POST` | `/api/auth/signup` | Public | Validates OTP, creates user, returns JWT bearer token |
| `POST` | `/api/auth/login` | Public | Validates OTP, authenticates user, returns JWT bearer token |

### Vault Files (`/api/files` — Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/files?email=...` | Lists all encrypted vault files for the authenticated user |
| `POST` | `/api/files/hide` | Multipart upload (`file`, `email`, optional `path`); encrypts and wipes matching PC file |
| `POST` | `/api/files/hide-path` | Reads local file at `path`, encrypts with AES-256-GCM, and wipes source from disk |
| `POST` | `/api/files/unhide` | Decrypts vault asset by `id`, restores to original PC path, and removes from vault |
| `GET` | `/api/files/download?id=...` | Streams decrypted file as attachment |
| `GET` | `/api/files/view?id=...` | Streams decrypted file inline for in-browser preview |
