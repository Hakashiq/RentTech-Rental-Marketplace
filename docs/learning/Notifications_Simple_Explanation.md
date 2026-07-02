# RentTech Notifications System: Simple Explanation

Welcome! This guide explains how RentTech's **In-App Notification Center** works in plain English. No coding experience required.

---

## 1. Why do Notifications exist?

In any P2P marketplace, timing is everything. 
* If a renter requests a DSLR camera, the owner needs to know immediately to accept it.
* If the owner rejects a booking, the renter needs to know so they can search for other gear.
* If an admin rejects a user's KYC documents, the user needs to know why and resubmit them.

Without notifications, users would have to manually refresh pages repeatedly to check for updates. The notification system automates this by pushing alerts whenever key events happen.

---

## 2. What are Database-Driven Notifications?

Instead of instantly broadcasting messages over the air, RentTech uses a **database-driven notifications architecture**.

When an event occurs (like a booking being created):
1. The backend automatically inserts a new row into the `notifications` table in the database.
2. The record contains fields like the recipient, title, message alert, notification type (e.g. `KYC_APPROVED`, `BOOKING_CREATED`), and whether it is read.
3. The notifications sit securely in the database until the recipient logs in and requests them.

---

## 3. Polling vs. WebSockets vs. Server-Sent Events (SSE)

When building notifications, developers choose between three primary protocols:

| Feature | Polling (Short Polling) | Server-Sent Events (SSE) | WebSockets |
| :--- | :--- | :--- | :--- |
| **How it Works** | The browser asks the server every $X$ seconds: *"Do I have new alerts?"* | The server keeps a one-way channel open to stream alerts to the browser. | A permanent, two-way open channel allows both sides to send data instantly. |
| **Connection Overhead** | Low per request, but high frequency of requests. | Medium connection overhead, keeps one socket open. | High initial connection setup, but zero overhead once open. |
| **Real-time Level** | Near real-time (delayed by the poll interval). | Real-time (instant push from server). | Real-time (instant bidirectional data). |
| **Server Complexity** | **Extremely Simple** (standard REST controllers). | Moderate (requires managing open connections). | **High** (requires dedicated socket handlers and state management). |

### Why did we choose Polling for the Placement Edition?
Short Polling is simple to write, requires no custom socket libraries, works out-of-the-box over standard HTTP, and is completely reliable. For a project showcase (Placement Edition), polling provides the exact same visual user experience with a fraction of the deployment complexity.

---

## 4. How Tech Giants scale Notifications

As platforms grow, short polling becomes inefficient because millions of users polling every 10 seconds would overwhelm the servers. Here is how major companies implement notifications:

* **GitHub**: Uses **WebSockets** for real-time dashboard notifications. If you are active on a repository, updates appear instantly.
* **LinkedIn**: Uses **Server-Sent Events (SSE)** for notifications because they are primarily one-way pushes (someone liked your post).
* **Airbnb**: Combines database storage with WebSockets for real-time dashboard messages, alongside offline push notifications (SMS and Email queues) for users who aren't active in the app.

---

## 5. Future Real-Time Migration Path

If RentTech were to scale to millions of users, we would migrate from short polling to **Server-Sent Events (SSE)** or **WebSockets**:

```mermaid
graph TD
    A[Action occurs: Booking Created] --> B[Save Notification to Database]
    B --> C{Active WebSocket Session?}
    C -->|Yes| D[Push alert directly over Socket Channel]
    C -->|No| E[Queue Offline Notification: Email/SMS]
```

1. **WebSocket Broker**: We would integrate a message broker like **RabbitMQ** or **Redis Pub/Sub** to route notifications to active browser sessions.
2. **Push Notification Service**: We would integrate Firebase Cloud Messaging (FCM) to trigger mobile phone push alerts when a user's browser is closed.

---

## 6. Frequently Asked Interview Questions

### Q1: Why did you implement pagination on the notifications endpoint?
> **Answer**: Over time, an active user can accumulate hundreds of notifications. Returning all of them at once would slow down page load times and waste database memory. Pagination (`GET /notifications?page=0&size=20`) ensures that we only load the newest 20 alerts, saving bandwidth.

### Q2: Why did you create a composite index on `recipient_id`, `is_read`, and `created_at`?
> **Answer**: The notification bell polls the unread count (`countByRecipientIdAndIsReadFalse`) and the list (`findByRecipientIdOrderByCreatedAtDescIdDesc`) very frequently. A composite index allows the database to locate matching records instantly without scanning the entire table, reducing query response times to under 10 milliseconds.

### Q3: Why is security handled at the resource owner level?
> **Answer**: Even though endpoints are authenticated, a malicious user could try to pass another user's notification ID to mark it read or delete it. Checking that the notification's recipient email matches the security principal email prevents cross-user security violations.
