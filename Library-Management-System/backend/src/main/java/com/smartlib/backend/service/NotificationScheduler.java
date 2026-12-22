package com.smartlib.backend.service;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.smartlib.backend.entity.BorrowedBook;
import com.smartlib.backend.enums.BookStatus;
import com.smartlib.backend.repository.BorrowedBookRepository;

import lombok.RequiredArgsConstructor;

/**
 * Service for automated background tasks.
 * Monitors book due dates and triggers notification events (like emails)
 * based on specific time-based conditions.
 */
@Service
@RequiredArgsConstructor
public class NotificationScheduler {

    private final BorrowedBookRepository borrowedBookRepository;
    private final EmailService emailService;
    private static final Logger logger = LoggerFactory.getLogger(NotificationScheduler.class);

    /**
     * Daily task to identify books due for return on the following day.
     * Scheduled to run every day at 09:00 AM.
     * * Cron format: [second] [minute] [hour] [day of month] [month] [day of week]
     */
    @Scheduled(cron = "0 0 9 * * ?")
    public void checkDueDates() {
        logger.info("Notification Scheduler: Starting daily due date check...");

        // Note: For better performance in large databases, consider using a custom query:
        // borrowedBookRepository.findAllByStatusAndExpectedReturnDate(BookStatus.ISSUED, tomorrow)
        List<BorrowedBook> allBorrowedRecords = borrowedBookRepository.findAll();
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        int reminderCount = 0;

        for (BorrowedBook record : allBorrowedRecords) {
            if (record.getStatus() == BookStatus.ISSUED && 
                record.getExpectedReturnDate() != null && 
                record.getExpectedReturnDate().isEqual(tomorrow)) {
                
                logger.info("Sending reminder to: {} for book: {}", 
                            record.getUser().getEmail(), record.getBook().getTitle());
                
                emailService.sendReminderEmail(
                    record.getUser().getEmail(), 
                    record.getBook().getTitle(), 
                    record.getExpectedReturnDate().toString()
                );
                reminderCount++;
            }
        }

        logger.info("Notification Scheduler: Completed. Total reminders sent: {}", reminderCount);
    }
}