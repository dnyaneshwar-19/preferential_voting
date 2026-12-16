# Preferential Voting System (Ranked-Choice / Instant-Runoff Voting)

A full-stack **Instant-Runoff Voting (IRV)** election platform built with **React, Node.js, Express, MongoDB, Socket.IO, and a C++ tallying engine**. Designed to replace traditional single-choice voting with a fairer, transparent, and cryptographically verifiable election workflow.

---

## Video Walkthrough

> **Watch the Full Project Explanation & Demo on YouTube:**
>
> [![Watch on YouTube](https://img.shields.io/badge/YouTube-Watch_Explanation_Video-red?style=for-the-badge&logo=youtube)](https://youtu.be/YOUR_VIDEO_ID_HERE)
>
> *(Replace `YOUR_VIDEO_ID_HERE` and optionally swap this badge for your video thumbnail image.)*

---

## Why Preferential Voting? (vs. First-Past-the-Post)

In traditional **First-Past-the-Post (FPTP)** single-choice voting, voters pick only one candidate. If their favorite candidate finishes last, their vote is effectively wasted—and a candidate can win even when the majority of voters preferred someone else.

**Preferential Voting** solves this so **every vote continues to count**:
1. Voters rank candidates in order of preference (`1st`, `2nd`, `3rd`, ... `Nth`).
2. In **Round 1**, all `1st`-choice votes are counted. If a candidate receives a strict majority (`> 50%`), they win immediately.
3. If no candidate has a majority, the **lowest-vote candidate is eliminated** (using an all-ballots tie-break if tied), and each of their ballots is **redistributed** to the voter's next active preference.
4. Rounds repeat until a candidate crosses `> 50%` (or a complete tie is declared).

| Feature | First-Past-the-Post (Single Choice) | Preferential Voting (This System) |
| :--- | :--- | :--- |
| **Ballot Input** | Single mark (`1` candidate) | Ranked preferences (`1st` to `Nth`) |
| **Wasted Votes** | Votes for eliminated/minor candidates are lost | Ballots transfer to the voter's next choice |
| **Winner Mandate** | Plurality (can win with e.g. 30% support) | True Majority (`> 50%` of ballots) |
| **Spoiler Effect** | High (similar candidates split votes) | Minimized via instant runoff transfers |
| **Transparency** | Single final count only | Full round-by-round breakdown & redistribution flow |

---

## Worked Example

> *Add your step-by-step worked example and explanatory diagrams below.*

```text
[ Example Scenario / Ballot Breakdown ]
- Total Voters: ...
- Candidates: ...
- Round 1 -> Tiebreak -> Elimination -> Redistribution -> Final Majority Winner
```

| Round / Step | Visual Diagram |
| :--- | :--- |
| **Example Ballots & Round 1** | `![Example Round 1](./docs/images/example-round-1.png)` |
| **Tiebreak & Redistribution** | `![Example Redistribution](./docs/images/example-redistribution.png)` |

---

## Website Screenshots

> *Add screenshots from your live application into a `docs/images/` folder (or image links) and update the paths below.*

| Page | Preview |
| :--- | :--- |
| **Admin Login & Dashboard** | `![Admin Dashboard](./docs/images/admin-dashboard.png)` |
| **Create Election & Custom Voter Fields** | `![Create Election](./docs/images/create-election.png)` |
| **Election Controls, Approvals & Progress** | `![Election Detail](./docs/images/election-detail.png)` |
| **Voter Self-Registration (`/register/:id`)** | `![Voter Registration](./docs/images/voter-registration.png)` |
| **Ranked Ballot Casting (`/vote/:id`)** | `![Voter Ballot](./docs/images/voter-ballot.png)` |
| **Live Round-by-Round Results (`/result/:id`)** | `![Election Results](./docs/images/election-results.png)` |

---

## Key Features & Technical Stack

### Where Each Technology Is Used

| Layer | Technologies Used | Purpose in Project |
| :--- | :--- | :--- |
| **Unified Frontend** (`frontend/admin`) | **React 19, Vite, Tailwind CSS, React Router v7, Lucide React, Socket.IO Client** | Single frontend serving both protected Admin routes (`/`, `/create`, `/election/:id`) and public Voter/Spectator routes (`/register/:id`, `/vote/:id`, `/result/:id`). |
| **API & Orchestration** (`backend`) | **Node.js (ESM), Express 5, Multer, Compression, Express Rate Limit, Socket.IO** | REST APIs, candidate/voter image uploads to `storage/`, gzip response compression, brute-force rate limiting, and real-time WebSocket updates. |
| **Database** (`backend/models`) | **MongoDB Atlas + Mongoose 9** | 7 indexed collections (`elections`, `candidates`, `voters`, `ballots`, `demoballots`, `rounds`, `results`) physically isolating `REAL` and `DEMO` ballots. |
| **Tallying Engine** (`backend/cpp`) | **C++ (`pv.cpp` via `child_process.spawn`)** | Fast IRV execution (`sync_with_stdio(false)`), strict majority check, `O(1)` `isTied` multi-ballot tie-break resolution, and redistribution logging. |
| **Security & Auth** (`backend/middleware`) | **JWT (`jsonwebtoken`), `bcryptjs`, Node `crypto` (HMAC-SHA256 & SHA-256)** | Admin authentication, bcrypt password hashing, anonymized ballot receipts, and tamper-evident result hashes. |

---

### Core Features (Detailed Overview)

1. **Dual Election Modes (`REAL` & `DEMO`)**
   - **`REAL` Mode:** Verified human voting stored in the `ballots` collection.
   - **`DEMO` Mode:** Admin-provided bulk ballots (`demoballots` collection) to test scale, edge cases, and tie-breaks without voter login.
2. **Customizable Voter Profiles & Self-Registration (`/register/:id`)**
   - Admin enters any free-text election category and defines dynamic `requiredVoterFields` in real time (e.g., `studentId`, `aadhaarNumber`, `department`).
   - Compulsory voter fields (`name`, `dob`, `photo`, and voter-chosen `password`) are validated alongside custom fields; the backend **auto-generates a unique `voterId`** (`V-XXXXXX`).
   - Also supports Admin one-go CSV/Excel copy-paste bulk voter upload.
3. **Two-Step Voter Verification & Manual Admin Approval**
   - Voters enter their `voterId`, `password`, `name`, `dob`, and election-specific custom fields via a tokenized link (`/vote/:id?token=...`).
   - Once details match, the voter enters a **Waiting for Admin Approval** screen while Admin reviews their photo/details and clicks **Approve** (or **Approve All**). **Socket.IO** unlocks the ballot automatically in real time.
4. **Interactive Ranked Ballot & Live Results Visualizer**
   - Horizontal sliding candidate cards with duplicate-free `1..N` preference pickers, per-row confirm/clear controls, and confirmation modal.
   - `/result/:id` streams results via **Socket.IO** and animates each round's vote bars, ties, tiebreak preferences, eliminations, and vote redistributions.

---

## Security Architecture (CIA Triad)

| Pillar | Implementation |
| :--- | :--- |
| **Confidentiality** | • Admin routes & dashboard locked behind **JWT** (`POST /admin/login`)<br>• Admin & voter passwords hashed with **bcrypt** (`bcryptjs`)<br>• Cast ballots store only a one-way **HMAC-SHA256 `receiptHash`** (never plaintext `voterId`) to guarantee ballot secrecy |
| **Integrity** | • Tokenized voting links (`votingToken` enforced on `verify-voter` and `vote`)<br>• **Atomic double-vote lock** (`Voter.findOneAndUpdate({ hasVoted: false, verificationStatus: "APPROVED" })`) + unique compound indexes<br>• Strict `JPEG`/`PNG`/`WebP` upload allowlist (`multer`)<br>• **SHA-256 `auditHash`** saved on every calculated `Result` |
| **Availability & Speed** | • Rate limiting (`express-rate-limit`) on registration, verification, and voting<br>• `compression()` middleware + `7d` static asset caching on `/storage`<br>• MongoDB `aggregate()` dashboard stats (eliminates N+1 queries) + `O(1)` C++ tie-break lookup |

---

## System Workflow

```mermaid
flowchart LR
  A["Admin Login (JWT)"] --> B["Create Election + Candidates + Custom Voter Fields"]
  B -->|REAL Mode| C["Voter Self-Registration (/register/:id) or Bulk Upload"]
  B -->|DEMO Mode| D["Admin Uploads Demo Ballots (demoballots)"]
  C --> E["Start Election -> Share /vote/:id?token=..."]
  E --> F["Voter Verifies Credentials + Admin Approves (Socket.IO)"]
  F --> G["Atomic Ballot Submit (HMAC receiptHash -> ballots)"]
  D --> H["End Election -> Calculate Results"]
  G --> H
  H --> I["Node pipes IDs/Ballots -> C++ IRV Engine (pv.exe/pv)"]
  I --> J["Save Rounds & Result (+ SHA-256 auditHash) -> Live /result/:id"]
```

---

## Project Structure

```text
preferential_voting/
├── backend/
│   ├── controllers/        # adminController, electionController, candidateController, ballotController, resultController
│   ├── cpp/
│   │   └── pv.cpp          # C++ Instant-Runoff Voting & tie-break engine
│   ├── middleware/         # JWT auth (requireAdmin) & multer image upload
│   ├── models/             # Election, Candidate, Voter, Ballot, DemoBallot, Round, Result
│   ├── routes/             # Express route definitions (/admin, /election, /result)
│   ├── utils/              # runElection.js (spawn IPC), parseElectionOutput.js, electionHelpers.js
│   └── server.js           # Express + Socket.IO + rate-limit + compression server
├── frontend/
│   └── admin/              # Unified Vite + React frontend (Admin Dashboard + Voter Register/Vote/Result pages)
└── storage/                # Local uploaded candidate & voter images (served at /storage)
```

---

## Local Setup & Running

### 1. Compile the C++ Engine
- **Windows (MinGW/MSYS2):**
  ```powershell
  g++ -O2 -fno-lto backend\cpp\pv.cpp -o backend\cpp\pv.exe
  ```
- **Linux / macOS:**
  ```bash
  g++ -O2 backend/cpp/pv.cpp -o backend/cpp/pv
  ```

### 2. Configure Environment Variables
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/preferential_voting
ADMIN_KEY=your_admin_key
BALLOT_SECRET=your_ballot_hmac_secret
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD_HASH=<bcrypt_hash_of_your_password>
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```
*(Generate `ADMIN_PASSWORD_HASH` via `node -e "import('bcryptjs').then(async ({default:b}) => console.log(await b.hash('YOUR_PASSWORD', 10)))"` inside `backend/`.)*

Create `frontend/admin/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Install & Start (2 Terminals)
- **Terminal 1 — Backend (`http://localhost:5000`):**
  ```powershell
  cd backend
  npm install
  npm run dev
  ```
- **Terminal 2 — Unified Frontend (`http://localhost:5173`):**
  ```powershell
  cd frontend\admin
  npm install
  npm run dev
  ```

---

## Key API Endpoints

| Access | Method & Path | Purpose |
| :--- | :--- | :--- |
| Public | `POST /admin/login` | Admin sign-in (returns JWT) |
| Admin (JWT) | `POST /election`, `GET /election`, `DELETE /election/:id` | Create, list, and password-confirmed delete elections |
| Admin (JWT) | `POST /election/:id/candidates` | Add candidate with `photo` / `logo` upload |
| Admin (JWT) | `PATCH /election/:id/start`, `PATCH /election/:id/stop` | Open/close voting & generate voting token |
| Admin (JWT) | `POST /election/:id/voters`, `PATCH .../approve`, `.../approve-all` | Bulk upload voters & manually approve/reject |
| Admin (JWT) | `POST /election/:id/demo-ballots` | Upload admin-provided `DEMO` ballots |
| Admin (JWT) | `POST /election/:id/calculate` | Run C++ engine & save `Round` + `Result` + `auditHash` |
| Public | `GET /election/:id/public`, `POST /election/:id/register` | Fetch election details & self-register voter |
| Public | `POST /election/:id/verify-voter`, `POST /election/:id/vote` | Two-step voter verification & atomic ballot submission |
| Public | `GET /election/:id/result` | Retrieve persisted round-by-round results & `auditHash` |
