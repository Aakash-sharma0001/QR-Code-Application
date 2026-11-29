package com.example.demo.repository;

import com.example.demo.model.RelationshipEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RelationshipRepository extends JpaRepository<RelationshipEntity, Long> {

    List<RelationshipEntity> findByStatus(String status);
}