package com.tomato.live.eval.controller;

import tools.jackson.databind.JsonNode;
import com.tomato.live.customer.entity.Customer;
import com.tomato.live.customer.service.CustomerService;
import com.tomato.live.rider.service.RiderService;
import com.tomato.live.restaurant.entity.Restaurant;
import com.tomato.live.restaurant.repository.RestaurantRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/eval")
public class EvalController {

    private final CustomerService customerService;
    private final RiderService riderService;
    private final RestaurantRepository restaurantRepository;

    @Value("${app.eval.enabled:false}")
    private boolean evalEnabled;

    public EvalController(
            CustomerService customerService,
            RiderService riderService,
            RestaurantRepository restaurantRepository) {
        this.customerService = customerService;
        this.riderService = riderService;
        this.restaurantRepository = restaurantRepository;
    }

    @PostMapping("/actors")
    public ResponseEntity<?> createActors(@RequestBody JsonNode request) {
	System.out.println("EVAL CONTROLLER REACHED - evalEnabled = " + evalEnabled);

        if (!evalEnabled) {
            return ResponseEntity.status(403)
                    .body(Map.of("error", "Evaluation endpoint is disabled"));
        }

        int riderCount = request.path("riders").asInt(0);
        int restaurantCount = request.path("restaurants").asInt(0);
        int customerCount = request.path("customers").asInt(0);
        int riderCapacity = request.path("rider_capacity").asInt(2);

        if (riderCount < 0 || restaurantCount < 0 || customerCount < 0
                || riderCount > 500 || restaurantCount > 100
                || customerCount > 1000 || riderCapacity < 1) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid actor counts or capacity"));
        }

        JsonNode near = request.path("near");
        double latitude = near.path("latitude").asDouble(17.385);
        double longitude = near.path("longitude").asDouble(78.4867);

        if (latitude < -90 || latitude > 90
                || longitude < -180 || longitude > 180) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid coordinates"));
        }

        List<String> riders = new ArrayList<>();
        List<String> restaurants = new ArrayList<>();
        List<Long> customers = new ArrayList<>();

        for (int i = 0; i < riderCount; i++) {
            var rider = riderService.registerRider(
                    "eval_rider_" + UUID.randomUUID()
            );
            rider.setLatitude(latitude);
            rider.setLongitude(longitude);
            riders.add(rider.getId());
        }

        for (int i = 0; i < restaurantCount; i++) {
            Restaurant restaurant = new Restaurant();
            restaurant.setName("eval_restaurant_" + UUID.randomUUID());
            restaurant.setLatitude(latitude);
            restaurant.setLongitude(longitude);
            restaurants.add(restaurantRepository.save(restaurant).getId());
        }

        for (int i = 0; i < customerCount; i++) {
            Customer customer = new Customer();
            customer.setName("Eval Customer " + UUID.randomUUID());
            customer.setPhone("9" + String.format("%09d",
                    new Random().nextInt(1_000_000_000)));
            customer.setActive(true);
            customers.add(customerService.create(customer).getId());
        }

        return ResponseEntity.ok(Map.of(
                "riders", riders,
                "restaurants", restaurants,
                "customers", customers,
                "rider_capacity", riderCapacity
        ));
    }
}