package com.example.demo.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "qr_codes")
public class QRCodeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔗 Many QR → One profile
    @ManyToOne
    @JoinColumn(name = "profile_id")
    private EmergencyProfileEntity profile;

    // 🔗 Many QR → One QR Type
    @ManyToOne
    @JoinColumn(name = "qr_type_id")
    private QRCodeTypeEntity qrType;

    private String qrUuid;
    
    @Column(name = "qr_size")
    private String qrSize;
    
    private String qrImageUrl;
    
    @Column(name = "download_count")
    private int downloadCount = 0;

    private String status = "ACTIVE";

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    // ================= GETTERS & SETTERS =================

    public Long getId() {
        return id;
    }

    public EmergencyProfileEntity getProfile() {
        return profile;
    }

    public void setProfile(EmergencyProfileEntity profile) {
        this.profile = profile;
    }

    public QRCodeTypeEntity getQrType() {
        return qrType;
    }

    public void setQrType(QRCodeTypeEntity qrType) {
        this.qrType = qrType;
    }

    public String getQrUuid() {
        return qrUuid;
    }

    public void setQrUuid(String qrUuid) {
        this.qrUuid = qrUuid;
    }

    public String getQrSize() {
        return qrSize;
    }

    public void setQrSize(String qrSize) {
        this.qrSize = qrSize;
    }

    public String getQrImageUrl() {
        return qrImageUrl;
    }

    public void setQrImageUrl(String qrImageUrl) {
        this.qrImageUrl = qrImageUrl;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public int getDownloadCount() {
        return downloadCount;
    }

    public void setDownloadCount(int downloadCount) {
        this.downloadCount = downloadCount;
    }
}