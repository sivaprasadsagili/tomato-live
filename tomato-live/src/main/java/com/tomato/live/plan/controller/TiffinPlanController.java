package com.tomato.live.plan.controller;

import com.tomato.live.plan.entity.TiffinPlan;
import com.tomato.live.plan.service.TiffinPlanService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans")
@CrossOrigin(origins = "http://localhost:5173")
public class TiffinPlanController {

    private final TiffinPlanService service;

    public TiffinPlanController(TiffinPlanService service) {
        this.service = service;
    }

    @GetMapping
    public List<TiffinPlan> getAllPlans() {
        return service.getAllPlans();
    }

    @GetMapping("/{id}")
    public TiffinPlan getPlanById(@PathVariable Long id) {
        return service.getPlanById(id);
    }

    @PostMapping
    public TiffinPlan createPlan(@RequestBody TiffinPlan plan) {
        return service.savePlan(plan);
    }

    @PutMapping("/{id}")
    public TiffinPlan updatePlan(
            @PathVariable Long id,
            @RequestBody TiffinPlan plan) {
        TiffinPlan existing = service.getPlanById(id);
        existing.setName(plan.getName());
        existing.setDescription(plan.getDescription());
        existing.setPrice(plan.getPrice());
        existing.setActive(plan.getActive());
        return service.savePlan(existing);
    }

    @DeleteMapping("/{id}")
    public void deletePlan(@PathVariable Long id) {
        service.deletePlan(id);
    }
}