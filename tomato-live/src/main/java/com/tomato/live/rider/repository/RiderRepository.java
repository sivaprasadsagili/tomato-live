package com.tomato.live.rider.repository;

import com.tomato.live.rider.entity.Rider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RiderRepository extends JpaRepository<Rider, String> {

    Optional<Rider> findByUsername(String username);
}