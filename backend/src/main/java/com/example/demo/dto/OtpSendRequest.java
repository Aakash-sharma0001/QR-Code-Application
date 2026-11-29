package com.example.demo.dto;
import jakarta.validation.constraints.Pattern;

public class OtpSendRequest {
	
	@Pattern(regexp = "^\\d{10}$", message = "Phone number must be exactly 10 digits")

    private String phone;

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }
}