package com.flipkart.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    @Async
    public void sendSimpleEmail(String to, String subject, String text) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            logger.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            logger.error("Failed to send email to: {}", to, e);
        }
    }

    @Async
    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            logger.info("HTML email sent successfully to: {}", to);
        } catch (MessagingException e) {
            logger.error("Failed to send HTML email to: {}", to, e);
        }
    }

    @Async
    public void sendOrderConfirmation(String to, String orderNumber) {
        String subject = "Order Confirmation - " + orderNumber;
        String htmlContent = String.format("""
            <html>
                <body>
                    <h2>Order Confirmed!</h2>
                    <p>Your order <strong>%s</strong> has been confirmed.</p>
                    <p>Thank you for shopping with Flipkart Clone!</p>
                    <p>You can track your order using the order number.</p>
                </body>
            </html>
            """, orderNumber);
        
        sendHtmlEmail(to, subject, htmlContent);
    }

    @Async
    public void sendWelcomeEmail(String to, String name) {
        String subject = "Welcome to Flipkart Clone!";
        String htmlContent = String.format("""
            <html>
                <body>
                    <h2>Welcome %s!</h2>
                    <p>Thank you for registering with Flipkart Clone.</p>
                    <p>Start shopping now and enjoy great deals!</p>
                </body>
            </html>
            """, name);
        
        sendHtmlEmail(to, subject, htmlContent);
    }

    @Async
    public void sendPasswordResetEmail(String to, String resetLink) {
        String subject = "Password Reset Request";
        String htmlContent = String.format("""
            <html>
                <body>
                    <h2>Password Reset</h2>
                    <p>Click the link below to reset your password:</p>
                    <a href="%s">Reset Password</a>
                    <p>This link will expire in 24 hours.</p>
                </body>
            </html>
            """, resetLink);
        
        sendHtmlEmail(to, subject, htmlContent);
    }
}