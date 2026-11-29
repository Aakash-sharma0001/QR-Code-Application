package com.example.demo.repository;

import com.example.demo.model.LoginHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LoginHistoryRepository 
        extends JpaRepository<LoginHistoryEntity, Long> {

    Optional<LoginHistoryEntity> findTopByUserIdOrderByLoginTimeDesc(Long userId);

}