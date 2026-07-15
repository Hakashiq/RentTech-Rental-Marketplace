package com.renttech.modules.email.dto;

import com.renttech.modules.email.entity.EmailLog;
import java.time.LocalDateTime;

public class EmailLogResponse {
    private Long id;
    private String recipient;
    private String subject;
    private String body;
    private String deliveryStatus;
    private LocalDateTime sentTime;
    private String errorMessage;

    public EmailLogResponse() {}

    public EmailLogResponse(EmailLog log) {
        this.id = log.getId();
        this.recipient = log.getRecipient();
        this.subject = log.getSubject();
        this.body = log.getBody();
        this.deliveryStatus = log.getDeliveryStatus();
        this.sentTime = log.getSentTime();
        this.errorMessage = log.getErrorMessage();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRecipient() {
        return recipient;
    }

    public void setRecipient(String recipient) {
        this.recipient = recipient;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public String getDeliveryStatus() {
        return deliveryStatus;
    }

    public void setDeliveryStatus(String deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }

    public LocalDateTime getSentTime() {
        return sentTime;
    }

    public void setSentTime(LocalDateTime sentTime) {
        this.sentTime = sentTime;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
}
