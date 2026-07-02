# RentTech — P2P Tech Rental Marketplace (Placement Edition)

RentTech is a production-quality, placement-ready peer-to-peer (P2P) technology equipment rental marketplace. It is built using Spring Boot (Backend REST APIs) and React (Frontend UI) with Tailwind CSS v4, demonstrating professional clean architecture, SOLID design principles, and comprehensive security controls.

---

## 📂 Project Structure

```
renttech/
├── backend/          # Spring Boot Java 21 REST API server
├── frontend/         # React, Vite, Tailwind CSS v4 SPA web app
└── docs/             # Technical specifications & design documents
```

For technical details, see the documentation in `docs/`:
- **[SRS.md](file:///D:/Antigravity/renttech/docs/SRS.md)**: Product specifications and business logic.
- **[Architecture.md](file:///D:/Antigravity/renttech/docs/Architecture.md)**: Clean architecture packages and data layer layouts.
- **[ERD.md](file:///D:/Antigravity/renttech/docs/ERD.md)**: MySQL database schema configurations.
- **[API.md](file:///D:/Antigravity/renttech/docs/API.md)**: Version 1 REST API contract agreements.
- **[TODO.md](file:///D:/Antigravity/renttech/docs/TODO.md)**: Feature checklist tracking.
- **[CHANGELOG.md](file:///D:/Antigravity/renttech/docs/CHANGELOG.md)**: Release version log history.

---

## ⚡ How to Run Locally

### 1. Database Setup
Ensure local MySQL is running with a database named `renttech`. Configure user credentials in `backend/src/main/resources/application.properties`.

### 2. Run Backend
Since Maven is bundled with IntelliJ on this system, and requires JDK 24, run the following in PowerShell:
```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-24"
& "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2025.2\plugins\maven\lib\maven3\bin\mvn.cmd" -f backend/pom.xml spring-boot:run
```
The server will start on port `8080`.

### 3. Run Frontend
Navigate to `frontend/` and run:
```bash
npm run dev
```
The client app will launch on `http://localhost:5173`.

---

## 🎬 End-to-End Walkthrough Demonstration

See **[walkthrough.md](file:///C:/Users/Dell/.gemini/antigravity/brain/5ff984e3-6ce9-4ca8-a524-50522071cba1/walkthrough.md)** for detailed visual instructions to run the following scenario:
1. Register User A (`owner@demo.com`) & User B (`renter@demo.com`).
2. Submit KYC for User A -> locks listing creation.
3. Login as Admin (`admin@renttech.com` / `admin123`) -> approve User A's Aadhaar card.
4. Login as User A -> create drone listing & upload images.
5. Login as User B -> browse catalog -> request rental.
6: Login as User A -> accept booking request -> renter receives booking accepted alert.
7: Login as User B -> complete rental -> leave a 5-star review rating -> owner receives review received alert.
8: Login as User A -> leave a 4-star review for renter -> renter receives review received alert -> aggregates automatically recalculate.
9: Click the header Bell Icon to slide open the Notification Center drawer.
10: Login as Admin -> delete review or broadcast SYSTEM notifications to all users.
