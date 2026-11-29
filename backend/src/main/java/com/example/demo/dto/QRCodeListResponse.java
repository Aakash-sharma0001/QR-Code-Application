package com.example.demo.dto;

import java.time.LocalDateTime;

public class QRCodeListResponse {

    private Long profileId;
    private Long qrId;
    private String qrImageUrl;
    private String status;
    private String qrSize;
    private String qrType;
    private long downloadCount;
    private LocalDateTime createdAt;
    private String relationshipName;

    // ✅ PRIVATE CONSTRUCTOR
    private QRCodeListResponse() {}

    // ================= BUILDER =================

    public static class Builder {
        private final QRCodeListResponse obj = new QRCodeListResponse();

        public Builder profileId(Long profileId) {
            obj.profileId = profileId;
            return this;
        }

        public Builder qrId(Long qrId) {
            obj.qrId = qrId;
            return this;
        }

        public Builder relationshipName(String relationshipName) {
            obj.relationshipName = relationshipName;
            return this;
        }

        public Builder qrImageUrl(String qrImageUrl) {
            obj.qrImageUrl = qrImageUrl;
            return this;
        }

        public Builder status(String status) {
            obj.status = status;
            return this;
        }

        public Builder qrSize(String qrSize) {
            obj.qrSize = qrSize;
            return this;
        }

        public Builder qrType(String qrType) {
            obj.qrType = qrType;
            return this;
        }

        public Builder downloadCount(long downloadCount) {
            obj.downloadCount = downloadCount;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            obj.createdAt = createdAt;
            return this;
        }

        public QRCodeListResponse build() {
            return obj;
        }
    }

    // ================= GETTERS =================

    public Long getProfileId() { return profileId; }
    public Long getQrId() { return qrId; }
    public String getQrImageUrl() { return qrImageUrl; }
    public String getStatus() { return status; }
    public String getQrSize() { return qrSize; }
    public String getQrType() { return qrType; }
    public long getDownloadCount() { return downloadCount; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getRelationshipName() { return relationshipName; }
}