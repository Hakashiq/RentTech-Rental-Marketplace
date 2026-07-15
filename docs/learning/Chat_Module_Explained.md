# Rental Conversation & Negotiation System (Chat Module)

This document details the implementation, database design, permission boundaries, and frontend flow of the RentTech Chat Module.

---

## 1. System Overview

The Chat Module is a dedicated **negotiation inbox** attached to equipment listings. It allows prospective renters to message equipment owners to clarify details, check availability, or negotiate prices *before* confirming a booking.

### Core Business Rules:
- A conversation belongs to exactly one equipment listing.
- A renter can have only one conversation thread per equipment.
- Only the listing owner and the renter can access a conversation's history and send messages within it.
- Messages are saved to MySQL and broadcast in real-time over WebSockets (STOMP).
- System triggers a `CHAT_MESSAGE` notification for the recipient.

---

## 2. Database Schema

### `conversations` table
Stores the distinct chat threads between a renter and an owner about a listing.
- `id` (BIGINT, PK, Auto Increment)
- `equipment_id` (BIGINT, FK -> equipments.id, Nullable = false)
- `owner_id` (BIGINT, FK -> users.id, Nullable = false)
- `renter_id` (BIGINT, FK -> users.id, Nullable = false)
- `last_message_at` (TIMESTAMP, Nullable = true)
- `created_at` / `updated_at` (TIMESTAMP)

### `messages` table
Stores the message logs.
- `id` (BIGINT, PK, Auto Increment)
- `conversation_id` (BIGINT, FK -> conversations.id, Nullable = false)
- `sender_id` (BIGINT, FK -> users.id, Nullable = false)
- `content` (TEXT, Nullable = false)
- `created_at` (TIMESTAMP, Nullable = false)

---

## 3. Security & Access Control

Access control checks are applied on both the REST API and the WebSocket inbound channel:

1. **Detail Access (`GET /conversations/{id}`)**: Checks that the authenticated user's ID matches either `ownerId` or `renterId`. If not, returns `403 Forbidden`.
2. **History Access (`GET /conversations/{id}/messages`)**: Checks authorization and returns `403 Forbidden` if unauthorized.
3. **Sending Messages (REST / WS)**:
   - Restricts message insertion to only the two participants.
   - Prevents suspended or blocked users from participating.

---

## 4. Frontend Component Breakdown

The Chat module is rendered by `ChatPage.jsx` located at `/chat` (general inbox) and `/chat/:conversationId` (focused chat):

- **Sidebar (`ChatSidebar`)**: Lists all conversations the user is participating in. Displays the other user's name, equipment thumbnail, and the latest message with timestamp.
- **Header (`ChatHeader`)**: Displays the details of the active equipment (Title, Category, Price) with a link to navigate back to details.
- **Message Area (`MessageList`)**: Displays messages with separate styles for sent and received bubbles, and auto-scrolls to the bottom.
- **Action Box (`BookingRedirect`)**: If the current user is the **renter**, renders a prominent **"Proceed to Booking"** button in the header card to take them directly to the booking form.
- **Input Area (`ChatInput`)**: A simple text input area with validations (preventing empty messages) and loading state indicators.

---

## 5. REST & WebSocket Routing

### REST Endpoints:
- `POST /conversations`: Creates or retrieves an existing conversation thread for `equipmentId`.
- `GET /conversations`: Lists conversations of the authenticated user.
- `GET /conversations/{id}`: Loads details of a specific thread.
- `GET /conversations/{id}/messages`: Loads messages.
- `POST /conversations/{id}/messages`: REST fallback endpoint for sending messages.

### WebSocket Topics:
- Inbound: `/app/chat.send` -> maps to `ChatWebSocketController` which calls `ChatService.sendMessage()`.
- Outbound: `/topic/chat/{conversationId}` -> clients subscribe to this destination to receive real-time messages.
