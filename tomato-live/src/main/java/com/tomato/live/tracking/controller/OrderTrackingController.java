package com.tomato.live.tracking.controller;

import com.tomato.live.order.entity.Order;
import com.tomato.live.order.service.OrderService;
import com.tomato.live.rider.service.RiderLocationService;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api/orders")
public class OrderTrackingController {

    private final OrderService orderService;
    private final RiderLocationService riderLocationService;

    private final Map<String, List<SseEmitter>> connections =
            new ConcurrentHashMap<>();

    public OrderTrackingController(
            OrderService orderService,
            RiderLocationService riderLocationService) {
        this.orderService = orderService;
        this.riderLocationService = riderLocationService;
    }

    @GetMapping("/{id}/track")
    public SseEmitter trackOrder(@PathVariable String id) {

        orderService.getOrder(id);

        SseEmitter emitter = new SseEmitter(0L);

        connections.computeIfAbsent(id, key -> new CopyOnWriteArrayList<>())
                .add(emitter);

        emitter.onCompletion(() -> removeEmitter(id, emitter));
        emitter.onTimeout(() -> removeEmitter(id, emitter));
        emitter.onError(error -> removeEmitter(id, emitter));

        return emitter;
    }

    @Scheduled(fixedDelay = 2000)
    public void sendOrderUpdates() {

        connections.forEach((orderId, emitters) -> {
            try {
                Order order = orderService.getOrder(orderId);

                Map<String, Object> update = new HashMap<>();
                update.put("order", order);

                if (order.getRiderId() != null) {
                    update.put(
                            "riderLocation",
                            riderLocationService.getLocation(order.getRiderId())
                    );
                    update.put(
                            "riderOnline",
                            riderLocationService.isRiderOnline(order.getRiderId())
                    );
                } else {
                    update.put("riderLocation", Map.of());
                    update.put("riderOnline", false);
                }

                for (SseEmitter emitter : emitters) {
                    emitter.send(
                            SseEmitter.event()
                                    .name("order-update")
                                    .data(update)
                    );
                }

            } catch (Exception exception) {
                emitters.forEach(
                        emitter -> emitter.completeWithError(exception)
                );
                connections.remove(orderId);
            }
        });
    }

    private void removeEmitter(String orderId, SseEmitter emitter) {

        List<SseEmitter> emitters = connections.get(orderId);

        if (emitters != null) {
            emitters.remove(emitter);

            if (emitters.isEmpty()) {
                connections.remove(orderId);
            }
        }
    }
}