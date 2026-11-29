package com.example.demo.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "qr_download_logs")
public class QRDownloadLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔗 Many logs → One QR
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "qr_id", nullable = false)
    private QRCodeEntity qr;

    // 🔗 Many logs → One profile
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private EmergencyProfileEntity profile;

    // 🔗 Many logs → One QR Type (🔥 IMPORTANT ADDITION)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "qr_type_id", nullable = false)
    private QRCodeTypeEntity qrType;

    // ⏱ Download time
    @Column(name = "downloaded_at", nullable = false, updatable = false)
    private LocalDateTime downloadedAt;

    // ✅ Automatically set timestamp
    @PrePersist
    protected void onCreate() {
        this.downloadedAt = LocalDateTime.now();
    }

    // ================= GETTERS & SETTERS =================

    public Long getId() {
        return id;
    }

    public QRCodeEntity getQr() {
        return qr;
    }

    public void setQr(QRCodeEntity qr) {
        this.qr = qr;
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

    public LocalDateTime getDownloadedAt() {
        return downloadedAt;
    }

    public void setDownloadedAt(LocalDateTime downloadedAt) {
        this.downloadedAt = downloadedAt;
    }
}