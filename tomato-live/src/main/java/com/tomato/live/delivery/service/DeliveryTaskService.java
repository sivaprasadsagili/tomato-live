package com.tomato.live.delivery.service;

import com.tomato.live.delivery.entity.DeliveryTask;
import com.tomato.live.delivery.repository.DeliveryTaskRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DeliveryTaskService {

    private final DeliveryTaskRepository repository;

    public DeliveryTaskService(DeliveryTaskRepository repository) {
        this.repository = repository;
    }

    public List<DeliveryTask> getAll() {
        return repository.findAll();
    }

    public DeliveryTask getById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public DeliveryTask save(DeliveryTask task) {
        return repository.save(task);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}