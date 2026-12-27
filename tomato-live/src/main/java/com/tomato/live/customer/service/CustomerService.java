package com.tomato.live.customer.service;

import com.tomato.live.customer.entity.Customer;
import com.tomato.live.customer.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    public List<Customer> getAll() {
        return repository.findAll();
    }

    public Customer getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
    }

    public Customer create(Customer customer) {
        if (repository.existsByPhone(customer.getPhone())) {
            throw new IllegalArgumentException("Phone number already exists");
        }
        return repository.save(customer);
    }

    public Customer update(Long id, Customer customer) {
        Customer existing = getById(id);

        if (repository.existsByPhoneAndIdNot(customer.getPhone(), id)) {
            throw new IllegalArgumentException("Phone number already exists");
        }

        existing.setName(customer.getName());
        existing.setPhone(customer.getPhone());
        existing.setEmail(customer.getEmail());
        existing.setAddress(customer.getAddress());
        existing.setActive(customer.isActive());

        return repository.save(existing);
    }

    public void delete(Long id) {
        Customer customer = getById(id);
        repository.delete(customer);
    }

    public List<Customer> search(String keyword) {
        return repository.findByNameContainingIgnoreCaseOrPhoneContaining(
                keyword, keyword);
    }
}