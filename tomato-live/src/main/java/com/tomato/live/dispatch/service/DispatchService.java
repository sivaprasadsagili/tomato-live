package com.tomato.live.dispatch.service;

import org.springframework.scheduling.annotation.Scheduled;
import com.tomato.live.dispatch.entity.DispatchOffer;
import com.tomato.live.dispatch.repository.DispatchOfferRepository;
import com.tomato.live.order.entity.Order;
import com.tomato.live.order.repository.OrderRepository;
import com.tomato.live.rider.entity.Rider;
import com.tomato.live.rider.repository.RiderRepository;
import com.tomato.live.rider.service.RiderLocationService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class DispatchService {

    private final DispatchOfferRepository offerRepository;
    private final OrderRepository orderRepository;
    private final RiderRepository riderRepository;
    private final RiderLocationService locationService;

    public DispatchService(
            DispatchOfferRepository offerRepository,
            OrderRepository orderRepository,
            RiderRepository riderRepository,
            RiderLocationService locationService) {
        this.offerRepository = offerRepository;
        this.orderRepository = orderRepository;
        this.riderRepository = riderRepository;
        this.locationService = locationService;
    }

    @Transactional
    public DispatchOffer offerNextRider(String orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        List<DispatchOffer> previousOffers =
                offerRepository.findByOrderId(orderId);
        if (!"PAID".equals(order.getPaymentStatus())) {
    throw new IllegalStateException("Order payment is not completed");
}

if (!"PLACED".equals(order.getStatus())) {
    throw new IllegalStateException("Order is not ready for dispatch");
}

        Set<String> alreadyOffered = previousOffers.stream()
        .filter(offer -> !"EXPIRED".equals(offer.getStatus()))
        .map(DispatchOffer::getRiderId)
        .collect(Collectors.toSet());

        List<Rider> candidates = riderRepository.findAll().stream()
                .filter(Rider::isAvailable)
                .filter(rider -> rider.getActiveOrderCount() < 2)
                .filter(rider -> rider.getLatitude() != null)
                .filter(rider -> rider.getLongitude() != null)
                .filter(rider -> !alreadyOffered.contains(rider.getId()))
                .filter(rider -> locationService.isRiderOnline(rider.getId()))
                .filter(rider -> distanceKm(
                        order.getDeliveryLatitude(),
                        order.getDeliveryLongitude(),
                        rider.getLatitude(),
                        rider.getLongitude()) <= 10)
                .sorted(Comparator.comparingDouble(rider ->
                        distanceKm(
                                order.getDeliveryLatitude(),
                                order.getDeliveryLongitude(),
                                rider.getLatitude(),
                                rider.getLongitude())))
                .toList();

        if (candidates.isEmpty()) {
            throw new IllegalStateException("No available riders found");
        }

        Rider rider = candidates.get(0);

        DispatchOffer offer = new DispatchOffer();
        offer.setOrderId(orderId);
        offer.setRiderId(rider.getId());
        offer.setStatus("PENDING");
        offer.setExpiresAt(LocalDateTime.now().plusSeconds(120));

        return offerRepository.save(offer);
    }

    private double distanceKm(
            double lat1, double lon1,
            double lat2, double lon2) {

        double earthRadius = 6371;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        return earthRadius * 2
                * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
@Transactional
public void acceptOffer(String riderId, String offerId) {
    DispatchOffer offer = offerRepository.findById(offerId)
        .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

    if (!offer.getRiderId().equals(riderId)) {
        throw new IllegalArgumentException("This offer belongs to another rider");
    }

    if (!"PENDING".equals(offer.getStatus())) {
        throw new IllegalArgumentException("Offer is no longer available");
    }

    if (offer.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
        offer.setStatus("EXPIRED");
        offerRepository.save(offer);
        throw new IllegalArgumentException("Offer has expired");
    }

    Order order = orderRepository.findById(offer.getOrderId())
        .orElseThrow(() -> new IllegalArgumentException("Order not found"));

    if (!"PLACED".equals(order.getStatus())) {
        throw new IllegalArgumentException("Order is no longer available");
    }
    if (!"PAID".equals(order.getPaymentStatus())) {
    throw new IllegalArgumentException("Order payment is not completed");
}

    Rider rider = riderRepository.findById(riderId)
        .orElseThrow(() -> new IllegalArgumentException("Rider not found"));

    if (!rider.isAvailable() || rider.getActiveOrderCount() >= 2) {
        throw new IllegalArgumentException("Rider has reached capacity");
    }

    order.setRiderId(riderId);
    order.setStatus("ACCEPTED");
    orderRepository.save(order);

    offer.setStatus("ACCEPTED");
    offerRepository.save(offer);

    rider.setActiveOrderCount(rider.getActiveOrderCount() + 1);
    rider.setAvailable(rider.getActiveOrderCount() < 2);
    riderRepository.save(rider);

    for (DispatchOffer otherOffer : offerRepository.findByOrderId(order.getId())) {
        if (!otherOffer.getId().equals(offerId)
                && "PENDING".equals(otherOffer.getStatus())) {
            otherOffer.setStatus("CANCELLED");
            offerRepository.save(otherOffer);
        }
    }
}

@Scheduled(fixedDelay = 5000)
@Transactional
public void reassignExpiredOffers() {

    LocalDateTime now = LocalDateTime.now();

    // Step 1: Mark all expired pending offers as EXPIRED.
    List<DispatchOffer> offers = offerRepository.findAll();

    for (DispatchOffer offer : offers) {
        if ("PENDING".equals(offer.getStatus())
                && offer.getExpiresAt().isBefore(now)) {

            offer.setStatus("EXPIRED");
            offerRepository.save(offer);
        }
    }

    // Step 2: Retry dispatch for paid orders that have no pending offer.
    List<Order> orders = orderRepository.findAll();

    for (Order order : orders) {

        if (!"PLACED".equals(order.getStatus())
                || !"PAID".equals(order.getPaymentStatus())) {
            continue;
        }

        boolean hasPendingOffer =
                offerRepository
                    .findFirstByOrderIdAndStatusOrderByCreatedAtDesc(
                        order.getId(), "PENDING")
                    .isPresent();

        if (hasPendingOffer) {
            continue;
        }

        try {
            offerNextRider(order.getId());

        } catch (IllegalStateException ex) {

            if (!"No available riders found".equals(ex.getMessage())) {
                throw ex;
            }

            // No eligible rider right now.
            // Keep the order PLACED and retry on the next scheduler run.
        }
    }
}

}