# RentTech Monolith Production Deployment Playbook

This playbook outlines the step-by-step procedures for deploying the RentTech monolith application (Spring Boot backend + MySQL + React frontend) to cloud infrastructure on **Render** utilizing **Cloudinary** for secure document and media storage.

---

## 📋 1. Pre-Deployment Checklist

Before deploying, ensure you have gathered the following credentials and accounts:
- [ ] **Render Account**: A free or paid tier account on [Render](https://render.com/).
- [ ] **Hosted MySQL Instance**: A MySQL instance on a managed provider (e.g. Aiven, Railway, AWS RDS, etc.).
- [ ] **Cloudinary Account**: A free or paid account on [Cloudinary](https://cloudinary.com/) for asset storage.
- [ ] **SMTP Server Details**: Credentials for email delivery (e.g. Gmail App Passwords, SendGrid, Mailgun, etc.).
- [ ] **JWT Key**: A randomly generated secure 256-bit hexadecimal string.

---

## 🔑 2. Environment Variable Configuration Reference

The backend configuration is entirely driven by environment variables. Configure these exact keys in the **Render Web Service** dashboard:

| Variable Name | Description | Example / Fallback Value |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Configures active Spring profiles. Must be `prod`. | `prod` |
| `PORT` | Dynamic port binding. Render sets this automatically. | `8080` |
| `SPRING_DATASOURCE_URL` | Full connection URL of your hosted MySQL database. | `jdbc:mysql://host:port/db?useSSL=true` |
| `SPRING_DATASOURCE_USERNAME` | Database username. | `db_user` |
| `SPRING_DATASOURCE_PASSWORD` | Database password. | `db_password` |
| `JWT_SECRET` | 256-bit hex signature key (minimum 64 characters). | `9a4f2c8d3b7a1e5f8g0...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary name shown in dashboard. | `renttech-cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary API Key. | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret. | `abcDeF-GhIjKlMnOpQrS` |
| `FRONTEND_URL` | The HTTPS URL of your deployed React static site. | `https://renttech.onrender.com` |
| `SPRING_MAIL_HOST` | Hostname of SMTP mail server. | `smtp.gmail.com` |
| `SPRING_MAIL_PORT` | Port of SMTP server. | `587` |
| `SPRING_MAIL_USERNAME` | Username (email address) for SMTP. | `notify@gmail.com` |
| `SPRING_MAIL_PASSWORD` | App-specific password/credential for SMTP. | `your_app_password` |
| `ADMIN_EMAIL` | Administrator account created on startup. | `admin@renttech.com` |
| `ADMIN_PASSWORD` | Administrator password created on startup. | `Admin@123` |

---

## ☁️ 3. Cloudinary Setup Instructions

1. Log in to [Cloudinary](https://cloudinary.com/) and go to the Console Dashboard.
2. Under **Product Environment Settings**, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Create the following folder structure under the **Media Library** tab (optional, as the application creates them automatically on upload):
   - `renttech/equipment/`
   - `renttech/kyc/`
   - `renttech/avatars/`
4. Under **Settings > Security**, ensure "Signed URLs" or "Authenticated" options are enabled if you plan to enforce strict signature checks on private items. KYC documents are uploaded as `authenticated` resources automatically to prevent unauthorized public link sharing.

---

## 🚀 4. Render Deployment Guide

### A. Deploy Database (Hosted MySQL)
Before starting, provision a MySQL database on your chosen hosting provider (e.g. Aiven, Railway, AWS RDS). Ensure your security group or access list permits connections from external IP addresses.

### B. Option 1: Blueprint Deployment (Recommended & Easiest)
We have configured a `render.yaml` Blueprint file at the root of the project. Using blueprints automatically configures both services and prompts you for variables in one step:
1. In the Render Dashboard, click **New > Blueprint**.
2. Connect your Git repository.
3. Render will parse `render.yaml` and display the setup page.
4. Input your environment variable values when prompted (such as `SPRING_DATASOURCE_URL`, `JWT_SECRET`, `CLOUDINARY_*`, etc.).
5. Click **Apply**. Render will automatically provision:
   - The Java Web Service (`renttech-backend`)
   - The Static Site (`renttech-frontend`)
6. Once the static site is up, copy its HTTPS URL and update the `FRONTEND_URL` environment variable inside your Backend Web Service settings to allow correct CORS origin mapping.

### C. Option 2: Manual Individual Services Deployment (Fallback)

#### Step 1: Deploy Spring Boot Backend (Render Web Service)
1. In the Render Dashboard, click **New > Web Service**.
2. Connect your Git repository.
3. Configure the settings:
   - **Name**: `renttech-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Java`
   - **Build Command**: `./mvnw clean package -DskipTests`
   - **Start Command**: `java -jar target/*.jar`
4. Click **Advanced** and add the environment variables listed in Section 2.
5. In the **Health Check Path** input field, enter: `/api/health`
6. Click **Create Web Service**.

#### Step 2: Deploy React Frontend (Render Static Site)
1. Click **New > Static Site**.
2. Connect your Git repository.
3. Configure the settings:
   - **Name**: `renttech-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add the following Environment Variable in the static site settings:
   - `VITE_API_URL`: The HTTPS URL of your newly deployed Render Web Service (e.g., `https://renttech-backend.onrender.com`).
5. Click **Create Static Site**.
6. Copy the static site's URL and update the `FRONTEND_URL` environment variable in your Backend Web Service configuration.

---

## 🛠️ 5. Troubleshooting Guide

### ⚠️ Backend fails to start (Application exit code 1)
- **Cause**: Gated startup checks failed.
- **Solution**: Check the backend deployment logs. The `EnvironmentValidator` component writes log lines detailing which environment variables are missing. Configure those keys in the Render settings and re-deploy.

### ⚠️ Failed to connect to MySQL database
- **Cause**: Database connection string is invalid or firewall blocked Render.
- **Solution**: Ensure your connection URL is valid and contains `?useSSL=false` or `?useSSL=true` based on the database hosting requirements. If using a provider like Aiven, whitelist external connections.

### ⚠️ Images not displaying or showing broken links
- **Cause**: Local uploads configuration or CORS blocking.
- **Solution**: Verify that `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are correctly configured. Cloudinary uploads are served over HTTPS directly.

### ⚠️ WebSockets/STOMP connection fails
- **Cause**: CORS origin checks blocking connections, or HTTP/HTTPS mismatch.
- **Solution**: Make sure `FRONTEND_URL` is configured in the backend environment variables with the exact domain name (including `https://`, excluding trailing slash). SockJS automatically scales communication from `https://` to secure WebSockets `wss://`.
