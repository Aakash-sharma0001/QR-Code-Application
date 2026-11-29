package com.example.demo.service;

import java.util.Map;

import com.example.demo.dto.RegisterRequest;

public interface OtpService {

    Map<String, Object> registerUser(RegisterRequest request);

    Map<String, Object> checkPhone(String phone);

    Map<String, Object> sendOtp(String phone);

    Object verifyOtpAndLogin(String phone, String enteredOtp);

    String logoutUser(String phone);
}