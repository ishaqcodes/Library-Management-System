package com.smartlib.backend.service.impl;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.mail.javamail.MimeMessagePreparator;
import org.springframework.stereotype.Service;

import com.smartlib.backend.service.EmailService;

import jakarta.mail.internet.InternetAddress;
import lombok.RequiredArgsConstructor;

/**
 * Implementation of the Email Service.
 * Responsible for delivering system-generated notifications, including 
 * registration OTPs and book return reminders via SMTP.
 */
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender javaMailSender;
    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Sends a One-Time Password (OTP) to the specified email for verification.
     *
     * @param to  The recipient's email address.
     * @param otp The generated verification code.
     */
    @Override
    public void sendOtpEmail(String to, String otp) {
        String subject = "SmartLib - Email Verification OTP";
        String content = String.format(
                "<div style='font-family: Arial, sans-serif;'>" +
                "<h2>SmartLib Verification</h2>" +
                "<p>Your One-Time Password for registration is:</p>" +
                "<h1 style='color: #007bff;'>%s</h1>" +
                "<p>This code is valid for 10 minutes. Please do not share it with anyone.</p>" +
                "</div>", otp);
        
        sendEmail(to, subject, content);
    }

    /**
     * Sends a reminder to a user regarding a book's due date.
     *
     * @param to        The recipient's email address.
     * @param bookTitle The title of the borrowed book.
     * @param dueDate   The expected return date.
     */
    @Override
    public void sendReminderEmail(String to, String bookTitle, String dueDate) {
        String subject = "Action Required: Book Return Reminder";
        String content = String.format(
                "<p>Greetings from SmartLib,</p>" +
                "<p>This is a reminder to return the book: <b>%s</b>.</p>" +
                "<p>The scheduled due date is: <b>%s</b>.</p>" +
                "<p>Please ensure timely return to avoid late fees.</p>", 
                bookTitle, dueDate);
        
        sendEmail(to, subject, content);
    }

    /**
     * Core helper method to prepare and send HTML-based Mime messages.
     *
     * @param to      Recipient's email.
     * @param subject Email subject line.
     * @param body    HTML content body.
     */
    private void sendEmail(String to, String subject, String body) {
        MimeMessagePreparator preparator = mimeMessage -> {
            MimeMessageHelper message = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            
            // Setting sender identity with a friendly display name
            message.setFrom(new InternetAddress(fromEmail, "SmartLib Admin"));
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body, true);
        };

        try {
            javaMailSender.send(preparator);
            logger.info("Email successfully dispatched to: {}", to);
        } catch (Exception e) {
            logger.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}