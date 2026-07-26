import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.subscriptions = {};
  }

  connect(onConnectCallback, onErrorCallback) {
    const token = localStorage.getItem('rt_token');
    if (!token) {
      console.error('No authorization token found for WebSocket connection');
      return;
    }

    // SockJS connection endpoint mapping dynamically to the active API URL
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const socket = new SockJS(`${baseUrl}/ws`);
    
    this.stompClient = new Client({
      webSocketFactory: () => socket,
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      debug: (str) => {
        // Keep logs for troubleshooting in dev environments
        console.log('[STOMP Debug]:', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000
    });

    this.stompClient.onConnect = (frame) => {
      console.log('STOMP Client connected successfully');
      if (onConnectCallback) onConnectCallback();
    };

    this.stompClient.onStompError = (frame) => {
      console.error('STOMP broker connection error:', frame.headers['message']);
      if (onErrorCallback) onErrorCallback(frame);
    };

    this.stompClient.onWebSocketClose = () => {
      console.log('STOMP WebSocket connection closed');
    };

    this.stompClient.activate();
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.subscriptions = {};
      console.log('STOMP Client deactivated and disconnected');
    }
  }

  subscribe(topic, onMessageCallback) {
    if (!this.stompClient || !this.stompClient.connected) {
      console.warn('STOMP Client is not connected. Subscription queued or aborted for topic:', topic);
      return null;
    }

    if (this.subscriptions[topic]) {
      this.subscriptions[topic].unsubscribe();
    }

    const subscription = this.stompClient.subscribe(topic, (message) => {
      try {
        const body = JSON.parse(message.body);
        onMessageCallback(body);
      } catch (err) {
        console.error('Failed to parse STOMP message body:', err);
      }
    });

    this.subscriptions[topic] = subscription;
    return subscription;
  }

  unsubscribe(topic) {
    if (this.subscriptions[topic]) {
      this.subscriptions[topic].unsubscribe();
      delete this.subscriptions[topic];
      console.log('Unsubscribed from topic:', topic);
    }
  }

  send(destination, body) {
    if (!this.stompClient || !this.stompClient.connected) {
      console.error('STOMP Client not connected. Aborted sending payload to:', destination);
      return;
    }

    this.stompClient.publish({
      destination: destination,
      body: JSON.stringify(body)
    });
  }

  isConnected() {
    return this.stompClient && this.stompClient.connected;
  }
}

const wsService = new WebSocketService();
export default wsService;
