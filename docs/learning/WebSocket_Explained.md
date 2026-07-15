# Real-Time Messaging with Spring WebSocket, SockJS, and STOMP

This document explains the technical architecture, protocol dynamics, and security model implemented for real-time messaging in RentTech.

---

## 1. What is WebSocket?

**WebSocket** is a standardized communication protocol (RFC 6455) that enables persistent, bidirectional, full-duplex communication between a client (browser) and a server over a single TCP connection.

Unlike traditional HTTP where every request requires opening a new TCP handshake and includes heavy headers:
- WebSocket starts with an **HTTP Upgrade Request** (Handshake).
- Once upgraded, the connection stays open.
- Both the client and the server can send messages at any time without waiting for each other.

---

## 2. Why SockJS?

In real-world environments, direct WebSockets can be blocked by:
- Strict corporate proxies, firewalls, or anti-virus software.
- Older browsers that do not support standard WebSockets.

**SockJS** is a browser JavaScript library (and a corresponding Spring WebSocket module) that provides a fallback mechanism. It emulates the WebSocket API using alternative transport protocols if direct WebSockets fail:
1. **WebSocket** (default/preferred)
2. **HTTP Streaming** (xhr-streaming, iframe-htmlfile)
3. **HTTP Long Polling** (xhr-polling, jsonp-polling)

---

## 3. Why STOMP?

WebSocket is a thin layer over TCP; it is a **frame-based protocol** but does not define *what* format the messages should have (it only supports text or binary).

**STOMP** (Simple Text Oriented Messaging Protocol) is a subprotocol that runs on top of WebSocket. It defines a standard messaging format modeled after HTTP:
- **Frames**: Every frame consists of a Command (e.g., `CONNECT`, `SEND`, `SUBSCRIBE`), Headers (e.g., `destination`, `content-type`), and a Body.
- **Publish/Subscribe Model**: Clients subscribe to specific destinations (e.g., `/topic/chat/5`) to receive messages and send messages to routing destinations (e.g., `/app/chat.send`).

---

## 4. Spring Boot Integration Architecture

In Spring Boot, WebSocket configuration is managed via `WebSocketMessageBrokerConfigurer`:

```
┌───────────┐  /app/chat.send   ┌───────────────┐
│  Client   ├──────────────────>│   Inbound     │  ──> [@MessageMapping]
│  (React)  │   (STOMP Frame)   │  Channel      │
└─────▲─────┘                   └───────────────┘
      │                                 │
      │                                 ▼
      │   /topic/chat/{id}      ┌───────────────┐
      └─────────────────────────┤ Simple Broker │  <── [StompMessagingTemplate]
         (Subscribed Streams)   └───────────────┘
```

1. **Inbound Channel**: Intercepts frames arriving from clients.
2. **Simple Broker**: Broadcasts messages to all subscribers on a matching destination prefix (e.g., `/topic`).
3. **Application Destinations**: Routes messages starting with `/app` to controller mapping endpoints (`@MessageMapping`).

---

## 5. Security Model (STOMP Connection Handshake)

Spring Security filters operate on the HTTP servlet request level, which means they intercept the initial **WebSocket Handshake** (HTTP request) but do **not** natively intercept subsequent STOMP messages flowing over the established persistent connection.

To secure inbound STOMP connection packets:
1. We intercept the `CONNECT` frame using a custom `ChannelInterceptor`.
2. Extract the JWT from the `Authorization` header inside the STOMP frame headers.
3. Validate the token, load user details, and populate the channel principal context:

```java
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (StompCommand.CONNECT.equals(accessor.getCommand())) {
                    String token = accessor.getFirstNativeHeader("Authorization");
                    // Validate JWT & set security principal...
                    accessor.setUser(authentication);
                }
                return message;
            }
        });
    }
}
```
