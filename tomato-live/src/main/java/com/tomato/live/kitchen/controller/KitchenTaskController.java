package com.tomato.live.kitchen.controller;

import com.tomato.live.kitchen.entity.KitchenTask;
import com.tomato.live.kitchen.service.KitchenTaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/kitchen")
@CrossOrigin(origins = "http://localhost:5173")
public class KitchenTaskController {

    private final KitchenTaskService service;

    public KitchenTaskController(KitchenTaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<KitchenTask> getAll() {
        return service.getAll();
    }

    @GetMapping("/date/{date}")
    public List<KitchenTask> getByDate(@PathVariable LocalDate date) {
        return service.getByDate(date);
    }

    @GetMapping("/{id}")
    public ResponseEntity<KitchenTask> getById(@PathVariable Long id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public KitchenTask create(@RequestBody KitchenTask task) {
        return service.save(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<KitchenTask> update(
            @PathVariable Long id,
            @RequestBody KitchenTask task) {

        return service.getById(id).map(existing -> {
            existing.setMealDate(task.getMealDate());
            existing.setMealType(task.getMealType());
            existing.setQuantity(task.getQuantity());
            existing.setStatus(task.getStatus());
            existing.setNotes(task.getNotes());

            return ResponseEntity.ok(service.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (service.getById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}