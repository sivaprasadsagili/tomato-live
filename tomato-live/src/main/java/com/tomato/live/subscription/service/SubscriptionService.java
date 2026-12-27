
package com.tomato.live.subscription.service;

import com.tomato.live.subscription.entity.Subscription;
import com.tomato.live.subscription.repository.SubscriptionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionService {

    private final SubscriptionRepository repository;

    public SubscriptionService(SubscriptionRepository repository) {
        this.repository = repository;
    }

    public List<Subscription> getAll() {
        return repository.findAll();
    }

    public Optional<Subscription> getById(Long id) {
        return repository.findById(id);
    }

    public Subscription save(Subscription subscription) {
        return repository.save(subscription);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}
