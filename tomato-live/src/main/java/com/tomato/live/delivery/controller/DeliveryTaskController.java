package com.tomato.live.delivery.controller;

import com.tomato.live.delivery.entity.DeliveryTask;
import com.tomato.live.delivery.service.DeliveryTaskService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin(origins = "http://localhost:5173")
public class DeliveryTaskController {

    private final DeliveryTaskService service;

    public DeliveryTaskController(DeliveryTaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<DeliveryTask> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public DeliveryTask getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public DeliveryTask create(@RequestBody DeliveryTask task) {
        return service.save(task);
    }

    @PutMapping("/{id}")
    public DeliveryTask update(@PathVariable Long id, @RequestBody DeliveryTask task) {
        task.setId(id);
        return service.save(task);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}