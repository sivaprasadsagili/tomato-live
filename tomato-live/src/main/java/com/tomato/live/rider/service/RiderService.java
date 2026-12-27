package com.tomato.live.rider.service;

import com.tomato.live.rider.entity.Rider;
import com.tomato.live.rider.repository.RiderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RiderService {

    private final RiderRepository riderRepository;
    private final RiderLocationService riderLocationService;

    public RiderService(
            RiderRepository riderRepository,
            RiderLocationService riderLocationService) {
        this.riderRepository = riderRepository;
        this.riderLocationService = riderLocationService;
    }

    @Transactional
    public Rider registerRider(String username) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username is required");
        }

        if (riderRepository.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Rider already exists");
        }

        Rider rider = new Rider();
        rider.setUsername(username);
        rider.setAvailable(true);
        rider.setActiveOrderCount(0);

        return riderRepository.save(rider);
    }

    public List<Rider> getAllRiders() {
        return riderRepository.findAll();
    }

    public Rider getRider(String riderId) {
        return riderRepository.findById(riderId)
                .orElseThrow(() -> new IllegalArgumentException("Rider not found"));
    }

    @Transactional
    public Rider updateLocation(
            String riderId,
            Double latitude,
            Double longitude) {

        if (latitude == null || latitude < -90 || latitude > 90) {
            throw new IllegalArgumentException("Invalid latitude");
        }

        if (longitude == null || longitude < -180 || longitude > 180) {
            throw new IllegalArgumentException("Invalid longitude");
        }

        Rider rider = getRider(riderId);

        riderLocationService.updateLocation(riderId, latitude, longitude);

	rider.setLatitude(latitude);
	rider.setLongitude(longitude);
	rider.setLastLocationUpdate(java.time.LocalDateTime.now());

	return riderRepository.save(rider);
    }
}