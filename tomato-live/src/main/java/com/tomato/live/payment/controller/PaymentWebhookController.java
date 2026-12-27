
package com.tomato.live.payment.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tomato.live.order.entity.Order;
import com.tomato.live.order.repository.OrderRepository;
import com.tomato.live.payment.entity.Payment;
import com.tomato.live.payment.repository.PaymentRepository;

import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentWebhookController {

    @Value("${app.payment.webhook-secret}")
    private String webhookSecret;

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

public PaymentWebhookController(
        PaymentRepository paymentRepository,
        OrderRepository orderRepository) {
    this.paymentRepository = paymentRepository;
    this.orderRepository = orderRepository;
}

    @PostMapping("/webhook")
    @Transactional
    public ResponseEntity<?> handleWebhook(
            @RequestHeader(value = "X-Signature", required = false) String signature,
            @RequestBody String rawBody) {

        try {
            if (signature == null || !signature.startsWith("t=")
                    || !signature.contains(",v1=")) {
                return ResponseEntity.status(401)
                        .body(Map.of("error", "Invalid signature header"));
            }

            String[] parts = signature.split(",", 2);
            String timestamp = parts[0].substring(2);
            String receivedSignature = parts[1].substring(3);

            long timestampValue = Long.parseLong(timestamp);

            if (Math.abs(Instant.now().getEpochSecond() - timestampValue) > 300) {
                return ResponseEntity.status(401)
                        .body(Map.of("error", "Webhook timestamp expired"));
            }

            String signedPayload = timestamp + "." + rawBody;

            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec key = new SecretKeySpec(
                    webhookSecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );

            mac.init(key);

            byte[] calculated = mac.doFinal(
                    signedPayload.getBytes(StandardCharsets.UTF_8)
            );

            byte[] received = HexFormat.of().parseHex(receivedSignature);

            if (!MessageDigest.isEqual(calculated, received)) {
                return ResponseEntity.status(401)
                        .body(Map.of("error", "Signature verification failed"));
            }

            JsonNode event = objectMapper.readTree(rawBody);

            String eventId = event.path("event_id").asText();
            String orderId = event.path("order_id").asText();
            String eventStatus = event.path("status").asText();

            if (eventId.isBlank() || orderId.isBlank()
                    || event.path("amount").isMissingNode()
                    || !event.path("amount").isNumber()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Missing or invalid event fields"));
            }

            if (!eventStatus.equalsIgnoreCase("success")
                    && !eventStatus.equalsIgnoreCase("failed")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Status must be success or failed"));
            }

            if (paymentRepository.findByWebhookEventId(eventId).isPresent()) {
                return ResponseEntity.ok(
                        Map.of("message", "Duplicate webhook ignored")
                );
            }

            Order order = orderRepository.findById(orderId).orElse(null);

            if (order == null) {
                return ResponseEntity.status(404)
                        .body(Map.of("error", "Order not found"));
            }

            BigDecimal receivedAmount = event.get("amount").decimalValue();

            if (order.getTotal().compareTo(receivedAmount) != 0) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Payment amount does not match order total"));
            }

            Payment payment = paymentRepository.findByOrderId(orderId)
                    .orElseGet(Payment::new);

            if ("Completed".equalsIgnoreCase(payment.getStatus())) {
                return ResponseEntity.ok(
                        Map.of("message", "Order is already paid")
                );
            }

            payment.setOrderId(orderId);
            payment.setWebhookEventId(eventId);
            payment.setAmount(receivedAmount.doubleValue());
            payment.setPaymentMethod("WEBHOOK");

            if (eventStatus.equalsIgnoreCase("success")) {
                payment.setStatus("Completed");
                order.setPaymentStatus("PAID");
            } else {
                payment.setStatus("Failed");
                order.setPaymentStatus("FAILED");
            }

            paymentRepository.save(payment);
            orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                    "message", "Payment processed successfully",
                    "order_id", orderId,
                    "payment_status", order.getPaymentStatus()
            ));

        } catch (Exception exception) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid webhook payload or signature"));
        }
    }
}
