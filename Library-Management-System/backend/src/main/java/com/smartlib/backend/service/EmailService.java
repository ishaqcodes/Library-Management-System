package com.smartlib.backend.service;

/**
 * Service interface for handling email notifications.
 * Defines the contract for sending automated system emails such as 
 * authentication OTPs and book return reminders.
 */
public interface EmailService {

    /**
     * Sends a One-Time Password (OTP) to a user's email for verification purposes.
     * * @param to  The recipient's email address.
     * @param otp The 6-digit verification code.
     */
    void sendOtpEmail(String to, String otp);

    /**
     * Sends a reminder notification to a user regarding an upcoming or 
     * overdue book return.
     * * @param to        The recipient's email address.
     * @param bookTitle The title of the borrowed book.
     * @param dueDate   The scheduled date of return.
     */
    void sendReminderEmail(String to, String bookTitle, String dueDate);
}