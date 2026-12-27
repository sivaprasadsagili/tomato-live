package com.tomato.live.rider.controller;

import com.tomato.live.rider.entity.Rider;
import com.tomato.live.rider.service.RiderService;
import com.tomato.live.rider.service.RiderLocationService;
import com.tomato.live.dispatch.repository.DispatchOfferRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/riders")
public class RiderController {

    private final RiderService riderService;
    private final RiderLocationService riderLocationService;
    private final DispatchOfferRepository offerRepository;

    public RiderController(
            RiderService riderService,
            RiderLocationService riderLocationService,
            DispatchOfferRepository offerRepository) {
        this.riderService = riderService;
        this.riderLocationService = riderLocationService;
        this.offerRepository = offerRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<Rider> registerRider(
            @RequestBody Map<String, String> request) {
        Rider rider = riderService.registerRider(request.get("username"));
        return ResponseEntity.status(HttpStatus.CREATED).body(rider);
    }

    @GetMapping
    public ResponseEntity<List<Rider>> getAllRiders() {
        return ResponseEntity.ok(riderService.getAllRiders());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Rider> getRider(@PathVariable String id) {
        return ResponseEntity.ok(riderService.getRider(id));
    }

    @PostMapping("/{id}/location")
    public ResponseEntity<Rider> updateLocation(
            @PathVariable String id,
            @RequestBody Map<String, Double> location) {

        Rider rider = riderService.updateLocation(
                id,
                location.get("latitude"),
                location.get("longitude"));

        return ResponseEntity.ok(rider);
    }

    @GetMapping("/{id}/online")
    public ResponseEntity<Map<String, Boolean>> checkOnlineStatus(
            @PathVariable String id) {
        riderService.getRider(id);
        return ResponseEntity.ok(
                Map.of("online", riderLocationService.isRiderOnline(id)));
    }

    @GetMapping("/{id}/offers")
    public ResponseEntity<Map<String, Object>> getOffers(
            @PathVariable String id) {

        riderService.getRider(id);

        List<Map<String, String>> offers =
                offerRepository.findByRiderIdAndStatus(id, "PENDING")
                        .stream()
                        .map(offer -> Map.of(
                                "offer_id", offer.getId(),
                                "order_id", offer.getOrderId()))
                        .toList();

        return ResponseEntity.ok(Map.of("offers", offers));
    }
}