package com.example.demo.repository;

import com.example.demo.model.QRCodeTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QRCodeTypeRepository extends JpaRepository<QRCodeTypeEntity, Long> {

    List<QRCodeTypeEntity> findByStatus(String status);
}