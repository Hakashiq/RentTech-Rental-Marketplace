# Email Notification Module Documentation

This document explains the architecture, templates, error isolation mechanism, and administration capabilities of the RentTech Email Notification System.

## Architecture & Data Flow

The email module is implemented as a clean extension of the existing RentTech Notification System. The business layers remain decoupled from the SMTP details:

```mermaid
graph TD
    A[Business Event: Registration / Booking / Payment] --> B[NotificationService]
    B --> C[Save in-app Notification to MySQL]
    B --> D[Dispatch to EmailService]
    D --> E[EmailTemplateService: Build HTML Body]
    D --> F[JavaMailSender: Dispatch to SMTP Host]
    D --> G[Save EmailLog to MySQL]
    F -.-> H[User/Admin external Gmail inbox]
```

## Configurable Properties

The system uses properties in `application.yml` mapped to environment variables for configuring credentials and the admin alert mailbox:

```yaml
spring:
  mail:
    host: ${SMTP_HOST:localhost}
    port: ${SMTP_PORT:587}
    username: ${SMTP_USERNAME:}
    password: ${SMTP_PASSWORD:}
    properties:
      mail:
        smtp:
          auth: ${SMTP_AUTH:false}
          starttls:
            enable: ${SMTP_STARTTLS:false}

renttech:
  admin:
    email: ${ADMIN_EMAIL:admin@renttech.com}
```

## Error Isolation Principles

To ensure mail server downtime does not crash the platform or roll back transactions:
1. **Isolated Operations**: Any connection issues, socket timeouts, or authentication errors during `JavaMailSender.send(...)` are caught immediately inside `EmailService`.
2. **Log Persistence**: Even if the SMTP send fails, a record is still inserted into the `email_logs` table with `delivery_status = 'FAILED'` and the corresponding stack trace message in `error_message`.
3. **Transactional Safety**: No mail exception is rethrown or propagated, preserving database integrity for registrations, bookings, and payments.

## Admin Email Control Center

The frontend provides a management view inside the Admin Dashboard:
- **Delivery Logs Grid**: Lists the recipient, subject, time, and delivery status (`SENT` or `FAILED`).
- **Resend Tool**: Dispatches immediate delivery retries using the database-persisted HTML body.
- **HTML Preview**: Opens a new sandbox window displaying the rendered HTML output.
- **Daily Performance Summary Trigger**: Compiles and emails the day's dashboard analytics to the administrator.
