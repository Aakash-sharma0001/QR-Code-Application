package com.example.demo.dto;

public class QRCodeRequest {

    private Long profileId;
    private Long qrTypeId;

   
    public QRCodeRequest() {
    	 // ✅ Required by Jackson for JSON deserialization
    }

    // Getters & Setters
    public Long getProfileId() {
        return profileId;
    }

    public void setProfileId(Long profileId) {
        this.profileId = profileId;
    }

    public Long getQrTypeId() {
        return qrTypeId;
    }

    public void setQrTypeId(Long qrTypeId) {
        this.qrTypeId = qrTypeId;
    }

}