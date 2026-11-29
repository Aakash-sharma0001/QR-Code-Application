package com.example.demo.dto;

public class QRCodeResponse {

    private Long qrId;
    private String qrUuid;
    private String qrImageUrl;
    private String qrSize;
    private String status;
    

    public QRCodeResponse(Long qrId, String qrUuid, String qrImageUrl, String qrSize, String status) {
        this.qrId = qrId;
        this.qrUuid = qrUuid;
        this.qrImageUrl = qrImageUrl;
        this.qrSize = qrSize;
        this.status = status;
    }

    public Long getQrId() {
        return qrId;
    }

    public String getQrUuid() {
        return qrUuid;
    }

    public String getQrImageUrl() {
        return qrImageUrl;
    }

    public String getQrSize() {
        return qrSize;
    }

    public String getStatus() {
        return status;
    }
}