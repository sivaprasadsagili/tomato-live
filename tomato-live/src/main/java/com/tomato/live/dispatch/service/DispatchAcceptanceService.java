
package com.tomato.live.dispatch.service;

import com.tomato.live.dispatch.entity.DispatchOffer;
import com.tomato.live.dispatch.repository.DispatchOfferRepository;
import com.tomato.live.order.entity.Order;
import com.tomato.live.order.repository.OrderRepository;
import com.tomato.live.rider.entity.Rider;
import com.tomato.live.rider.repository.RiderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class DispatchAcceptanceService {

    private final DispatchOfferRepository offerRepository;
    private final OrderRepository orderRepository;
    private final RiderRepository riderRepository;

    public DispatchAcceptanceService(
            DispatchOfferRepository offerRepository,
            OrderRepository orderRepository,
            RiderRepository riderRepository) {
        this.offerRepository = offerRepository;
        this.orderRepository = orderRepository;
        this.riderRepository = riderRepository;
    }

    @Transactional
    public Order acceptOffer(String riderId, String offerId) {

        DispatchOffer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

        if (!offer.getRiderId().equals(riderId)) {
            throw new IllegalArgumentException("This offer belongs to another rider");
        }

        if (!"PENDING".equals(offer.getStatus())) {
            throw new IllegalArgumentException("Offer is no longer pending");
        }

        if (offer.getExpiresAt().isBefore(LocalDateTime.now())) {
            offer.setStatus("EXPIRED");
            offerRepository.save(offer);
            throw new IllegalArgumentException("Offer has expired");
        }

        Order order = orderRepository.findById(offer.getOrderId())
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (!"PLACED".equals(order.getStatus())) {
            throw new IllegalArgumentException("Order is no longer available");
        }

        Rider rider = riderRepository.findById(riderId)
                .orElseThrow(() -> new IllegalArgumentException("Rider not found"));

        if (!rider.isAvailable() || rider.getActiveOrderCount() >= 2) {
            throw new IllegalArgumentException("Rider is not available");
        }

        offer.setStatus("ACCEPTED");
        offerRepository.save(offer);

        order.setRiderId(riderId);
        order.setStatus("ACCEPTED");
        orderRepository.save(order);

        rider.setActiveOrderCount(rider.getActiveOrderCount() + 1);
        riderRepository.save(rider);

        return order;
    }
}
