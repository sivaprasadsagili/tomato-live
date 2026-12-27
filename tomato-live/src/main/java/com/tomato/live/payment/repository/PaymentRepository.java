package com.tomato.live.payment.repository;

import com.tomato.live.payment.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByWebhookEventId(String webhookEventId);

    Optional<Payment> findByOrderId(String orderId);
}