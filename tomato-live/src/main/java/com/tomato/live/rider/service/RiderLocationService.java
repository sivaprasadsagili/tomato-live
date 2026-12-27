package com.tomato.live.rider.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.geo.Point;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class RiderLocationService {

    private static final String RIDER_GEO_KEY = "riders:locations";
    private static final String RIDER_HEARTBEAT_PREFIX = "rider:heartbeat:";

    private final StringRedisTemplate redisTemplate;

    public RiderLocationService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void updateLocation(
            String riderId,
            double latitude,
            double longitude) {

        if (latitude < -90 || latitude > 90) {
            throw new IllegalArgumentException("Invalid latitude");
        }

        if (longitude < -180 || longitude > 180) {
            throw new IllegalArgumentException("Invalid longitude");
        }

        redisTemplate.opsForGeo().add(
                RIDER_GEO_KEY,
                new Point(longitude, latitude),
                riderId
        );

        redisTemplate.opsForValue().set(
                RIDER_HEARTBEAT_PREFIX + riderId,
                String.valueOf(System.currentTimeMillis()),
                Duration.ofSeconds(60)
        );
    }

    public boolean isRiderOnline(String riderId) {
        return Boolean.TRUE.equals(
                redisTemplate.hasKey(RIDER_HEARTBEAT_PREFIX + riderId)
        );
    }

    public Map<String, Double> getLocation(String riderId) {

        List<Point> points = redisTemplate.opsForGeo()
                .position(RIDER_GEO_KEY, riderId);

        if (points == null || points.isEmpty() || points.get(0) == null) {
            return Map.of();
        }

        Point point = points.get(0);

        return Map.of(
                "latitude", point.getY(),
                "longitude", point.getX()
        );
    }
}