# Chat Read Receipts (✓ / ✓✓)

## 1. Objective
RentTech incorporates real-time chat read receipts to allow users to verify if their peer has viewed their messages. This design conforms to industry standards (e.g., WhatsApp, Telegram) using:
* Single tick (`✓`) for messages sent and saved on the server.
* Double tick (`✓✓`) for messages read by the recipient.

---

## 2. Database Model
We track read states on the persistent `Message` entity:
```java
@Column(name = "is_read", nullable = false)
private boolean isRead = false;

@Column(name = "read_at")
private LocalDateTime readAt;
```

---

## 3. Real-Time WebSocket Synchronization Flow
Read receipts must update instantly without requiring page refreshes. This is accomplished using **STOMP over WebSocket**:

```mermaid
sequenceDiagram
    participant Sender
    participant Server
    participant Recipient
    
    Sender->>Server: SEND /app/chat.send {content} (✓ Sent)
    Server-->>Recipient: BROADCAST /topic/chat/{id} (New Message)
    Note over Recipient: Recipient opens conversation
    Recipient->>Server: SEND /app/chat.read {conversationId}
    Server->>Server: Update is_read=true, read_at=now
    Server-->>Sender: BROADCAST /topic/chat/{id} {type: "READ_RECEIPT"}
    Note over Sender: UI updates from ✓ to ✓✓ (Green Ticks)
```

---

## 4. REST Fallback
If WebSocket is reconnecting, opening the chat makes a REST call to `GET /conversations/{id}/messages`. The backend transaction automatically marks all unread incoming messages as read and updates the database, ensuring consistency when the recipient joins next.
