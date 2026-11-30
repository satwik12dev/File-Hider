<div align="center">

# CypherVault

### *End-to-End Zero-Knowledge File Hider, AES-256-GCM Vault & Forensic Disk Wiper*

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-24-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Encryption](https://img.shields.io/badge/Cipher-AES--256--GCM-0b1a30?style=for-the-badge)](https://en.wikipedia.org/wiki/Galois/Counter_Mode)

<p align="center">
  <b>CypherVault</b> is a full-stack secure file isolation platform built with <b>React 19 + Vite 8</b> and <b>Spring Boot 3.4 + MySQL 8</b>. Sensitive files are encrypted in memory using <b>AES-256-GCM</b>, persisted inside an authenticated relational vault (<code>LONGBLOB</code>), and <b>forensically zero-overwritten + unlinked from the host PC disk</b> until passwordless OTP-verified restoration.
</p>

[Features](#-key-features) • [Architecture](#-system-architecture) • [Workflows](#-end-to-end-workflows) • [Backend Setup](#-backend-setup-spring-boot) • [Frontend Setup](#-frontend-setup-react--vite) • [REST API](#-rest-api-reference) • [Troubleshooting](#-troubleshooting)

</div>

---

## Table of Contents

- [Overview & Comparison](#-overview--comparison)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [End-to-End Workflows](#-end-to-end-workflows)
- [Database Schema](#-database-schema)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Backend Setup (Spring Boot)](#-backend-setup-spring-boot)
- [Frontend Setup (React + Vite)](#-frontend-setup-react--vite)
- [Secrets & Git Hygiene](#-secrets--git-hygiene)
- [REST API Reference](#-rest-api-reference)
- [Security Design](#-security-design)
- [Troubleshooting](#-troubleshooting)

---

## Overview & Comparison

Standard OS file hiding (`attrib +h` on Windows or `.` prefix on Unix) only toggles directory visibility flags, leaving file contents intact on disk for recovery tools and file managers. **CypherVault** isolates the file out of the filesystem entirely:

| Capability | Traditional OS Hiding | Password ZIP / Archive | CypherVault |
| :--- | :--- | :--- | :--- |
| **Disk Footprint** | File remains on disk | Archive remains on disk | **Overwritten with zeros & unlinked from PC** |
| **Encryption** | None | Optional ZIP crypto | **AES-256-GCM with per-file random IV** |
| **Integrity Check** | None | Basic CRC32 | **SHA-256 cryptographic checksum** |
| **Authentication** | OS login only | Static password | **Passwordless Email OTP + Stateless JWT** |
| **In-App Preview** | External app required | Must extract first | **Universal Viewer (PDF, Media, Text, Binary Hex)** |
| **Restoration** | Toggle hidden attribute | Manual extraction | **One-click decrypt & restore to original PC path** |

---

## Key Features

### Frontend (`React 19` + `Vite 8`)
- **Landing Page (`GuestHero.jsx`)**: Sticky frosted navbar, enclave showcase hero, 4-step interactive concealment workflow simulator, security capability cards, deep navy highlight banner, and FAQ accordion.
- **Full-Screen Passwordless Auth (`AuthPage.jsx`)**:
  - Edge-to-edge split-screen Login & Sign Up with **Sign In / Create Account** switcher tabs.
  - Zero master passwords — uses **manual 4-digit email OTP entry** (OTP is never exposed on screen).
  - Animated **Unlocking Your Vault** redirection transition into the dashboard.
- **Minimal Full-Screen Dashboard (`Dashboard.jsx`)**:
  - Clean top navbar layout (no sidebar) locked to `100vh` with zero outer over-scrolling.
  - Displays only the authenticated user's actual hidden files with real-time **Hidden Files Count**, **Memory Used**, and **Storage Available** against a **2 GB per-account demo quota**.
  - Two concealment modes: **Drag & Drop / File Upload** (with automatic PC path detection & wipe) and **Direct Local Path Wipe**.
- **Universal File Previewer (`PreviewModal.jsx`)**: View *any* file format directly inside the vault:
  - **PDF**: Embedded decrypted PDF viewer.
  - **Images / Audio / Video**: Decrypted media playback with zoom controls.
  - **Text / Code / Logs / Config**: Scrollable viewer (auto-detects printable UTF-8 content).
  - **Binary / Office / Archives / Unknown Extensions**: Decrypted **Hex + ASCII Byte Inspector** + one-click full-file download.
- **Restore & Logout (`ConfirmUnhideModal.jsx`, `LoggedOutScreen.jsx`)**: Atomic restoration back to the original PC path and dedicated session-cleared logout screen.
- **Offline Demo Fallback (`services/api.js`)**: `localStorage` fallback when previewing the frontend without a live backend.

### Backend (`Spring Boot 3.4` + `MySQL 8`)
- **AES-256-GCM Engine (`AesEncryptionService`)**: Encrypts payloads with random 12-byte IVs and computes SHA-256 checksums.
- **Forensic Disk Sanitization (`VaultService`)**:
  - Strips Windows readonly/system/hidden attributes (`attrib -r -s -h`).
  - Zero-overwrites file bytes via `RandomAccessFile` and syncs file descriptors.
  - Handles Windows Explorer thumbnailer / Defender temporary file locks with multi-attempt deletion and a non-blocking background cleanup thread.
  - Resolves files across OneDrive (`OneDrive\Desktop`, `OneDrive\Pictures`, `OneDrive\Documents`), standard user folders, and non-system drive roots (`File.listRoots()`) by filename + exact byte size.
- **Stateless Security (`SecurityConfig`, `JwtService`, `JwtAuthenticationFilter`)**: HMAC-SHA256 JWT bearer authentication (`Authorization: Bearer <token>` or `?token=` query param for inline media/PDF streaming).
- **Async OTP Mailer (`OtpService`, `AsyncConfig`)**: Dispatches 4-digit OTP codes asynchronously via Gmail SMTP SSL (`465`) with a 60-second rate limit per email.

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client ["Frontend — React 19 + Vite 8 (Port 3000)"]
        Landing["GuestHero.jsx<br/>Landing & Interactive Demo"]
        Auth["AuthPage.jsx<br/>Full-Screen Passwordless OTP"]
        Dash["Dashboard.jsx<br/>Full-Screen Minimal Vault (2 GB Quota)"]
        Preview["PreviewModal.jsx<br/>Universal Viewer + Hex Inspector"]
    end

    Proxy["Vite Dev Proxy<br/>/api/* -> http://127.0.0.1:8080"]

    subgraph Server ["Backend — Spring Boot 3.4 (Port 8080)"]
        Sec["SecurityConfig + JwtAuthenticationFilter"]
        AuthCtrl["AuthController (/api/auth/*)"]
        VaultCtrl["VaultFileController (/api/files/*)"]
        HealthCtrl["HealthController (/api/health)"]
        OtpSvc["OtpService (60s Cooldown + Async SMTP)"]
        VaultSvc["VaultService (Deep Scanner + Disk Wipe)"]
        AesSvc["AesEncryptionService (AES-256-GCM)"]
    end

    subgraph Infra ["Persistence & OS"]
        DB[("MySQL 8 (Port 3306)<br/>FileHider: user & data")]
        Disk["Host Filesystem<br/>C:\\, D:\\, OneDrive"]
        SMTP["Gmail SMTP (Port 465 SSL)"]
    end

    Client --> Proxy --> Sec
    Sec --> AuthCtrl & VaultCtrl & HealthCtrl
    AuthCtrl --> OtpSvc --> SMTP
    AuthCtrl --> DB
    VaultCtrl --> VaultSvc --> AesSvc
    VaultSvc --> DB
    VaultSvc --> Disk
```

---

## End-to-End Workflows

### 1. Passwordless OTP & JWT Login Flow
```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant F as AuthPage.jsx
    participant B as AuthController
    participant M as Gmail SMTP

    U->>F: Enter Email (+ Name if Sign Up)
    F->>B: POST /api/auth/send-otp
    B->>M: Async dispatch 4-digit OTP (60s rate limit)
    B-->>F: 200 OK (OTP never shown on UI)
    U->>F: Manually enters 4-digit OTP from email
    F->>B: POST /api/auth/login (or /signup)
    B-->>F: 200 OK + Stateless JWT Token
    F->>U: Animated "Unlocking Your Vault" -> Dashboard
```

### 2. File Concealment & Disk Wipe Lifecycle
1. **Upload or Local Path**: User selects a file (`POST /api/files/hide`) or submits an absolute PC path (`POST /api/files/hide-path`).
2. **Encrypt & Persist**: `AesEncryptionService` encrypts the plaintext bytes with AES-256-GCM and stores the ciphertext, IV, SHA-256 checksum, size, and content type in MySQL (`data` table).
3. **Locate & Sanitize**: `VaultService` resolves the exact local file (via `customPath` or deep scan across user folders and drive roots matching filename + byte size), clears attributes, overwrites bytes with zeros, and deletes the file from disk (with background retry if temporarily locked by Windows Explorer/Defender).
4. **Restore**: Clicking **Restore** (`POST /api/files/unhide`) decrypts the blob, writes it back to the original PC path (or `Desktop` / `Downloads` fallback), and removes the vault entry.

---

## Database Schema

Database name: `FileHider` (auto-created if missing via `createDatabaseIfNotExist=true`).

- **`user` table** (`User.java`):
  - `id` (PK), `name`, `email` (unique), `created_at`, `updated_at`
- **`data` table** (`VaultFile.java`, indexed on `email`):
  - `id` (PK), `nameoffile`, `path`, `email`, `bin_data` (`LONGBLOB`), `iv`, `checksum` (`SHA-256`), `file_size`, `content_type`, `created_at`, `updated_at`

---

## Project Structure

```text
FileHiderApp/
├── .gitignore
├── README.md
├── backend/
│   ├── pom.xml
│   ├── .env.example
│   └── src/
│       ├── main/
│       │   ├── java/com/filehider/
│       │   │   ├── FileHiderApplication.java
│       │   │   ├── config/          # AsyncConfig, CorsConfig, OpenApiConfig, SecurityConfig, WebStaticConfig
│       │   │   ├── controller/      # AuthController, HealthController, VaultFileController
│       │   │   ├── dto/             # ApiResponse, AuthRequest, FileResponseDto, HidePathRequest, SendOtpRequest, UnhideRequest
│       │   │   ├── entity/          # User, VaultFile
│       │   │   ├── exception/       # GlobalExceptionHandler, ResourceNotFoundException
│       │   │   ├── repository/      # UserRepository, VaultFileRepository
│       │   │   ├── security/        # AesEncryptionService, JwtAuthenticationFilter, JwtService
│       │   │   └── service/         # OtpService, UserService, VaultService
│       │   └── resources/
│       │       ├── application.properties
│       │       └── application-local.properties  # Git-ignored local secrets
│       └── test/java/com/filehider/
│           ├── security/            # AesEncryptionServiceTest, JwtServiceTest
│           └── service/             # OtpServiceTest, VaultServiceTest
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js               # Dev server :3000 + /api proxy -> :8080
    └── src/
        ├── App.jsx                  # Route orchestration, transitions & modals
        ├── index.css                # CypherVault navy/slate tokens, OTP & layout styles
        ├── services/
        │   └── api.js               # REST client, JWT headers & offline fallback
        └── components/
            ├── Logo.jsx             # SVG shield emblem
            ├── GuestHero.jsx        # Landing page + interactive 4-step demo + FAQ
            ├── AuthPage.jsx         # Full-screen split Login/Signup + manual OTP + redirect
            ├── Dashboard.jsx        # Full-screen minimal dashboard (2 GB quota)
            ├── PreviewModal.jsx     # Universal file previewer + binary hex inspector
            ├── ConfirmUnhideModal.jsx
            ├── LoggedOutScreen.jsx
            └── ui/                  # Toast notifications & UI primitives
```

---

## Prerequisites

- **Java JDK 24**
- **Apache Maven 3.9+**
- **MySQL 8.0+** running on `localhost:3306`
- **Node.js 18+** & **npm**

---

## Backend Setup (Spring Boot)

1. **Navigate to `backend`**:
   ```powershell
   cd backend
   ```

2. **Configure local secrets** (create `backend/src/main/resources/application-local.properties`, which is git-ignored and loaded automatically via `spring.config.import`):
   ```properties
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   spring.mail.username=YOUR_GMAIL_ADDRESS
   spring.mail.password=YOUR_GMAIL_APP_PASSWORD
   vault.security.master-key=YOUR_32_CHAR_AES_MASTER_KEY
   vault.jwt.secret=YOUR_256_BIT_JWT_SECRET_KEY
   ```
   *(Alternatively, export `DB_PASSWORD`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `VAULT_MASTER_KEY`, and `JWT_SECRET` as environment variables — see `backend/.env.example`.)*

3. **Start the Spring Boot server**:
   ```powershell
   mvn spring-boot:run
   ```
   - API Base URL: `http://localhost:8080`
   - Health Check: `http://localhost:8080/api/health`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`
   - Actuator: `http://localhost:8080/actuator/health`

4. **Run unit tests** (uses H2 in-memory database):
   ```powershell
   mvn test
   ```

---

## Frontend Setup (React + Vite)

1. **Navigate to `frontend`**:
   ```powershell
   cd frontend
   ```

2. **Install dependencies**:
   ```powershell
   npm install
   ```

3. **Start development server** (Port `3000`, proxies `/api/*` to `http://127.0.0.1:8080`):
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Production build & lint**:
   ```powershell
   npm run build
   npm run lint
   ```

---

## Secrets & Git Hygiene

- `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `**/application-local.properties`, `*.pem`, `*.key`, `target/`, `node_modules/`, and `dist/`.
- Never put real database passwords, Gmail App Passwords, AES keys, or JWT secrets into `application.properties` or `.env.example`.

---

## REST API Reference

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns `{ status: "UP", framework, service, timestamp }` |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Public | `{ email, mode, name }` | Sends 4-digit OTP via email (60s cooldown) |
| `POST` | `/api/auth/signup` | Public | `{ email, name, otp }` | Verifies OTP, registers user, issues JWT |
| `POST` | `/api/auth/login` | Public | `{ email, otp }` | Verifies OTP, returns JWT bearer token |

### Vault Files (`/api/files` — Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/files?email=...` | Lists all encrypted files for the authenticated user |
| `POST` | `/api/files/hide` | Multipart upload (`file`, `email`, optional `path`); encrypts & wipes matching PC file |
| `POST` | `/api/files/hide-path` | Body `{ path, email }`; reads file from disk, encrypts & wipes original |
| `POST` | `/api/files/unhide` | Body `{ id }`; decrypts, restores to PC disk, and removes from vault |
| `GET` | `/api/files/download?id=...` | Streams decrypted file as attachment |
| `GET` | `/api/files/view?id=...` | Streams decrypted file inline for universal preview |

---

## Security Design

- **Authenticated Encryption**: `AES/GCM/NoPadding` with 256-bit derived key, 12-byte random IV per file, and 128-bit authentication tag.
- **Path Safety Guard (`VaultService.isPathSafeForDeletion`)**: Blocks operations on OS-critical paths (`\Windows`, `\Program Files`, `\Boot`, `\Recovery`, `\etc`, `\bin`, `\usr`, `\sys`, root drives).
- **Principal Isolation**: `VaultFileController` verifies that the JWT principal matches the requested `email` on every file operation.
- **Max Upload Limit**: Configured at `100MB` per file (`spring.servlet.multipart.max-file-size=100MB`).

---

## Troubleshooting

| Issue | Cause & Fix |
| :--- | :--- |
| **`Port 8080 was already in use`** | An older Spring Boot instance is running. Stop it (`Ctrl+C` or terminate the Java process on port 8080) and re-run `mvn spring-boot:run`. |
| **`429 Too Many Requests` on OTP** | `OtpService` enforces a 60-second cooldown per email. Wait 60 seconds before requesting a new code. |
| **MySQL connection refused** | Ensure MySQL 8 is running on `localhost:3306` and your password in `application-local.properties` matches. |
| **Image still visible briefly after upload** | Windows Explorer Thumbnailer / Defender can hold a brief lock on newly modified images; `VaultService` retries deletion in the background until the lock releases. |
