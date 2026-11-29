package com.example.demo.repository;

import com.example.demo.model.OtpEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface OtpRepository extends JpaRepository<OtpEntity, Long> {

    Optional<OtpEntity> findTopByPhoneOrderByExpiryTimeDesc(String phone);

    @Transactional
    @Modifying
    void deleteByPhone(String phone);
}