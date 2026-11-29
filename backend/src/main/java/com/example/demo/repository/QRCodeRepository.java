package com.example.demo.repository;

import com.example.demo.model.QRCodeEntity;



import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QRCodeRepository extends JpaRepository<QRCodeEntity, Long> {

    Optional<QRCodeEntity> findByQrUuid(String qrUuid);

    Optional<QRCodeEntity> findByQrImageUrlContaining(String fileName);

    // ✅ Total QR codes per user
    long countByProfile_User_Id(Long userId);

    // ✅ Active QR codes per user
    long countByProfile_User_IdAndStatus(Long userId, String status);

    // ✅ Total downloads (SUM) per profile
    @Query(value = "SELECT COALESCE(SUM(download_count), 0) FROM qr_codes WHERE profile_id = :profileId", nativeQuery = true)
    Long getTotalDownloads(@Param("profileId") Long profileId);
    
    

    // ✅ for generate QR (1 QR per profile)
    List<QRCodeEntity> findByProfile_Id(Long profileId);

    // ✅ for fetching all QRs for a user
    List<QRCodeEntity> findByProfile_User_Id(Long userId);
    
}