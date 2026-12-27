package com.tomato.live.plan.service;

import com.tomato.live.plan.entity.TiffinPlan;
import com.tomato.live.plan.repository.TiffinPlanRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TiffinPlanService {

    private final TiffinPlanRepository repository;

    public TiffinPlanService(TiffinPlanRepository repository) {
        this.repository = repository;
    }

    public List<TiffinPlan> getAllPlans() {
        return repository.findAll();
    }

    public TiffinPlan getPlanById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
    }

    public TiffinPlan savePlan(TiffinPlan plan) {
        return repository.save(plan);
    }

    public void deletePlan(Long id) {
        repository.deleteById(id);
    }
}