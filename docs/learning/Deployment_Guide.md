# RentTech Deployment Guide: Simple Explanation

This guide explains how to build, package, and deploy RentTech in simple, non-technical English.

---

## 1. What does "Deployment" mean?
During development, the application runs on your local machine (`localhost`). **Deployment** is the process of building, packaging, and moving your application to a remote server (like AWS, Azure, Heroku, or Render) so that anyone on the internet can access it.

---

## 2. Step-by-Step Production Build Lifecycle

```
[ Backend Source Code ]  →  mvn clean package  →  [ renttech.jar (Single Runnable File) ]
[ Frontend Source Code ] →  npm run build      →  [ dist/ (Optimized HTML/CSS/JS Folder) ]
```

### Step 1: Package the Backend (Java Spring Boot)
1.  We run the build command `mvn clean package`.
2.  Maven compiles our Java code, runs database schema checks, and compiles everything into a single file called a **JAR** (e.g. `renttech-0.0.1-SNAPSHOT.jar`).
3.  This JAR contains Tomcat, Spring Boot, and all modules. It can be run on any server with a simple command:
    `java -jar renttech.jar`

### Step 2: Build the Frontend (React Vite)
1.  We run the build command `npm run build` in the frontend folder.
2.  Vite compiles our React code, minifies CSS, removes comments, and outputs a highly optimized folder called `dist/`.
3.  This folder contains flat HTML, CSS, and Javascript files that can be served instantly by fast CDNs (like Netlify, Vercel, or Nginx).

### Step 3: Connect to a Cloud Database (MySQL)
In production, we do *not* run a database on the same machine. We connect to a managed cloud database (like Amazon RDS) using connection environment variables:
*   `DB_HOST`: Database server IP/URL.
*   `DB_USER`: Database username.
*   `DB_PASSWORD`: Secure database password.

---

## 3. Environment Variables Documentation
To keep secrets (like JWT keys and database passwords) secure, we *never* write them directly in our code. We store them as **Environment Variables** in the hosting console:

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| `PORT` | Server port for incoming calls | `8080` |
| `DB_HOST` | Database host URL | `rds.amazonaws.com` |
| `DB_NAME` | MySQL database name | `renttech_prod` |
| `DB_USER` | MySQL database login user | `admin` |
| `DB_PASSWORD` | MySQL database login password | `SuperSecurePassword` |
| `JWT_SECRET` | Secret key used to sign JWTs | `VeryLongRandomSigningKeyString` |
| `JWT_EXPIRATION` | Token expiry duration in ms | `86400000` (24 hours) |
