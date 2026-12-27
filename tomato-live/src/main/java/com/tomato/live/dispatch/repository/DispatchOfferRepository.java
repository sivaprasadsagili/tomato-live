package com.tomato.live.dispatch.repository;

import com.tomato.live.dispatch.entity.DispatchOffer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DispatchOfferRepository
        extends JpaRepository<DispatchOffer, String> {

    List<DispatchOffer> findByRiderIdAndStatus(
            String riderId, String status);

    List<DispatchOffer> findByOrderId(String orderId);

    Optional<DispatchOffer> findFirstByOrderIdAndStatusOrderByCreatedAtDesc(
            String orderId, String status);
}