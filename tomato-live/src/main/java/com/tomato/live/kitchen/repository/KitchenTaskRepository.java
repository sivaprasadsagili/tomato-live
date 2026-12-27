package com.tomato.live.kitchen.repository;

import com.tomato.live.kitchen.entity.KitchenTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface KitchenTaskRepository extends JpaRepository<KitchenTask, Long> {

    List<KitchenTask> findByMealDate(LocalDate mealDate);

}