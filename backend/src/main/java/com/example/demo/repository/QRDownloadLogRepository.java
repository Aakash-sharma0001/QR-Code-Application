	package com.example.demo.repository;

import com.example.demo.model.QRDownloadLog;
import com.example.demo.model.QRCodeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QRDownloadLogRepository extends JpaRepository<QRDownloadLog, Long> {

    long countByProfile_User_Id(Long userId);
    void deleteByQr(QRCodeEntity qr);
}