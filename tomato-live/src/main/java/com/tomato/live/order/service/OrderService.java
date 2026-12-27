package com.tomato.live.order.service;

import com.tomato.live.order.dto.CreateOrderRequest;
import com.tomato.live.order.entity.Order;
import com.tomato.live.order.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional
    public Order createOrder(
            CreateOrderRequest request,
            String customerId,
            String idempotencyKey) {

        if (idempotencyKey == null || idempotencyKey.isBlank()) {
            throw new IllegalArgumentException("Idempotency-Key header is required");
        }

        if (idempotencyKey.length() > 100) {
            throw new IllegalArgumentException("Idempotency-Key must not exceed 100 characters");
        }

        return orderRepository.findByIdempotencyKey(idempotencyKey)
                .orElseGet(() -> {
                    Order order = new Order();
                    order.setCustomerId(customerId);
                    order.setRestaurantId(request.getRestaurantId());
                    order.setTotal(request.getTotal());
                    order.setDeliveryLatitude(request.getDeliveryLatitude());
                    order.setDeliveryLongitude(request.getDeliveryLongitude());
                    order.setIdempotencyKey(idempotencyKey);
                    order.setStatus("PLACED");

                    return orderRepository.save(order);
                });
    }

    public Order getOrder(String orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional
    public Order updateStatus(String orderId, String newStatus) {
        Order order = getOrder(orderId);

        List<String> allowedTransitions = switch (order.getStatus()) {
            case "PLACED" -> List.of("ACCEPTED");
            case "ACCEPTED" -> List.of("READY");
            case "READY" -> List.of("PICKED_UP");
            case "PICKED_UP" -> List.of("DELIVERED");
            default -> List.of();
        };

        if (!allowedTransitions.contains(newStatus)) {
            throw new IllegalArgumentException("Invalid order status transition");
        }

        order.setStatus(newStatus);
        return orderRepository.save(order);
    }
}