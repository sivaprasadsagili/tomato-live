package com.tomato.live.dispatch.controller;

import com.tomato.live.dispatch.service.DispatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class DispatchController {

    private final DispatchService dispatchService;

    public DispatchController(DispatchService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping("/dispatch/orders/{orderId}/offer")
    public ResponseEntity<?> offerNextRider(@PathVariable String orderId) {
        return ResponseEntity.ok(dispatchService.offerNextRider(orderId));
    }

    @PostMapping("/riders/{id}/offers/{offerId}/accept")
    public ResponseEntity<Map<String, String>> acceptOffer(
            @PathVariable String id,
            @PathVariable String offerId) {

        dispatchService.acceptOffer(id, offerId);

        return ResponseEntity.ok(
            Map.of("message", "Offer accepted successfully")
        );
    }
}