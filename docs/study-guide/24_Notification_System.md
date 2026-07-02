# Notification System

## 1. Introduction
This document details the database-driven paginated in-app notification center.

## 2. Why do we need it?
Analogy: An inbox drawer. As important events happen (booking requests, payments), message slips (Notifications) are dropped in. You read them at your own pace, sorted newest first.

## 3. Where is it located?
com.renttech.modules.notification/

## 4. Code Flow
System event -> NotificationService.createNotification() -> saved in database -> Client retrieves /notifications?page=0&size=20.

## 5. Class-by-Class Explanation
Notification: Main message entity.
NotificationType: Enum listing categories.
NotificationService: Handles dispatcher saves.

## 6. Method-by-Method Explanation
createNotification(): Builds and saves alerts.
getUserNotifications(): PageRequest gets unread lists, newest first.

## 7. Database Interaction
Inserts into notifications table. Indexes recipient_id and created_at columns for fast lookups.

## 8. Request Example
GET /notifications?page=0&size=5
Returns: JSON list with read flags and message content.

## 9. Internal Execution
Spring Data Pageable interface translates page requests to SQL LIMIT and OFFSET queries automatically.

## 10. Common Bugs
Loading thousands of notifications at once, causing memory exhaust. Solution: Enforce database pagination boundaries.

## 11. Interview Questions
Q1: Why do we use pagination for notifications?
Answer: To limit payload sizes, reducing database query times and server memory footprint under high traffic volumes.

## 12. Summary
Key Takeaways: Paginated database notifications track read states, keeping users informed of platform milestones.
