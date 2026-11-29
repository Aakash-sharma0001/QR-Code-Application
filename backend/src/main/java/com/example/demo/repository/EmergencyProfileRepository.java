package com.example.demo.repository;

import com.example.demo.model.EmergencyProfileEntity;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface EmergencyProfileRepository extends JpaRepository<EmergencyProfileEntity, Long> {
	List<EmergencyProfileEntity> findByUserId(Long userId);
	List<EmergencyProfileEntity> findByStatus(String status);
	boolean existsByPrimaryContact(String primaryContact);
}