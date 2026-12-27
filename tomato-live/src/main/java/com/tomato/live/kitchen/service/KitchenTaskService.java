package com.tomato.live.kitchen.service;

import com.tomato.live.kitchen.entity.KitchenTask;
import com.tomato.live.kitchen.repository.KitchenTaskRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class KitchenTaskService {

    private final KitchenTaskRepository repository;

    public KitchenTaskService(KitchenTaskRepository repository) {
        this.repository = repository;
    }

    public List<KitchenTask> getAll() {
        return repository.findAll();
    }

    public List<KitchenTask> getByDate(LocalDate date) {
        return repository.findByMealDate(date);
    }

    public Optional<KitchenTask> getById(Long id) {
        return repository.findById(id);
    }

    public KitchenTask save(KitchenTask task) {
        return repository.save(task);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}