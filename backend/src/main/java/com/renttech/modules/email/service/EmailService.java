package com.renttech.modules.email.service;

import com.renttech.modules.email.entity.EmailLog;
import com.renttech.modules.email.repository.EmailLogRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final EmailLogRepository emailLogRepository;

    public EmailService(JavaMailSender mailSender, EmailLogRepository emailLogRepository) {
        this.mailSender = mailSender;
        this.emailLogRepository = emailLogRepository;
    }

    @Transactional
    public EmailLog sendHtmlEmail(String to, String subject, String htmlBody) {
        if (to == null || to.isBlank()) {
            logger.warn("Skipping email sending: Recipient address is null or empty. Subject: {}", subject);
            return null;
        }

        logger.info("Preparing to send email to: {}, Subject: {}", to, subject);
        
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            helper.setFrom("no-reply@renttech.com", "RentTech Market");
            
            mailSender.send(message);
            
            logger.info("Email sent successfully to: {}", to);
            
            EmailLog log = new EmailLog(to, subject, htmlBody, "SENT", null);
            return emailLogRepository.save(log);
            
        } catch (Exception e) {
            logger.error("Failed to send email to: {}, Subject: {}. Error: {}", to, subject, e.getMessage(), e);
            
            // Save as FAILED, but DO NOT propagate the exception.
            // This satisfies the "no rollback on mail server failure" rule.
            EmailLog failedLog = new EmailLog(to, subject, htmlBody, "FAILED", e.getMessage());
            try {
                return emailLogRepository.save(failedLog);
            } catch (Exception dbEx) {
                logger.error("Failed to save failed email log to database: {}", dbEx.getMessage(), dbEx);
            }
        }
        return null;
    }
}
