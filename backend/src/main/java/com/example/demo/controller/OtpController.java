package com.example.demo.controller;

import com.example.demo.service.OtpService;
import com.example.demo.security.JwtUtil;
import com.example.demo.dto.OtpSendRequest;
import com.example.demo.dto.OtpVerificationRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.util.ControllerLogUtil;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;

@RestController
@RequestMapping("/api/otp")
public class OtpController {

    private static final Logger log = LoggerFactory.getLogger(OtpController.class);

    private static final String CONTROLLER = "OtpController";
    private static final String PHONE = "phone";
    private static final String REQUEST_RECEIVED = "REQUEST_RECEIVED";

    private static final String STATUS = "status";              
    private static final String MESSAGE = "message";
    private static final String SUCCESS = "SUCCESS";
    private static final String FAILED = "FAILED";

    private final OtpService otpService;
    private final JwtUtil jwtUtil;
    private final ControllerLogUtil controllerLogUtil;

    public OtpController(OtpService otpService,
                         JwtUtil jwtUtil,
                         ControllerLogUtil controllerLogUtil) {
        this.otpService = otpService;
        this.jwtUtil = jwtUtil;
        this.controllerLogUtil = controllerLogUtil;
    }

    // ================================
    // CHECK PHONE
    // ================================
    @PostMapping("/check-phone")
    public Map<String, Object> checkPhone(@Valid @RequestBody OtpSendRequest request) {

        String phone = request.getPhone();

        controllerLogUtil.info(
                log, CONTROLLER, phone,
                "CHECK_PHONE", REQUEST_RECEIVED,
                Map.of(PHONE, phone)
        );

        return otpService.checkPhone(phone);
    }

    // ================================
    // SEND OTP
    // ================================
    @PostMapping("/send")
    public Map<String, Object> sendOtp(@Valid @RequestBody OtpSendRequest request) {

        String phone = request.getPhone();

        controllerLogUtil.info(
                log, CONTROLLER, phone,
                "SEND_OTP", REQUEST_RECEIVED,
                Map.of(PHONE, phone)
        );

        return otpService.sendOtp(phone);
    }

    // ================================
    // RESEND OTP
    // ================================
    @PostMapping("/resend")
    public Map<String, Object> resendOtp(@Valid @RequestBody OtpSendRequest request) {

        String phone = request.getPhone();

        controllerLogUtil.info(
                log, CONTROLLER, phone,
                "RESEND_OTP", REQUEST_RECEIVED,
                Map.of(PHONE, phone)
        );

        return otpService.sendOtp(phone);
    }

    // ================================
    // VERIFY OTP
    // ================================
    @PostMapping("/verify")
    public Object verifyOtp(@Valid @RequestBody OtpVerificationRequest request) {

        String phone = request.getPhone();

        controllerLogUtil.info(
                log, CONTROLLER, phone,
                "VERIFY_OTP", REQUEST_RECEIVED,
                Map.of(PHONE, phone)
        );

        return otpService.verifyOtpAndLogin(phone, request.getOtp());
    }

    // ================================
    // REGISTER USER
    // ================================
    @PostMapping("/register")
    public Map<String, Object> registerUser(@Valid @RequestBody RegisterRequest request) {

        controllerLogUtil.info(
                log, CONTROLLER, request.getPhone(),
                "REGISTER_USER", REQUEST_RECEIVED,
                Map.of(PHONE, request.getPhone())
        );

        return otpService.registerUser(request);
    }

    // ================================
    // DASHBOARD
    // ================================
    @PostMapping("/dashboard")
    public Map<String, Object> dashboard(@RequestHeader("Authorization") String token) {

        if (token == null || token.isBlank()) {
            return Map.of(STATUS, FAILED, MESSAGE, "Missing token");
        }

        token = extractToken(token);

        try {
            String phone = jwtUtil.extractPhone(token);

            return Map.of(
                    STATUS, SUCCESS,
                    MESSAGE, "Dashboard access granted",
                    PHONE, phone
            );

        } catch (Exception e) {
            log.error("Invalid JWT", e);
            return Map.of(STATUS, FAILED, MESSAGE, "Invalid token");
        }
    }

    // ================================
    // LOGOUT
    // ================================
    @PostMapping("/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String token) {

        if (token == null || token.isBlank()) {
            return Map.of(STATUS, FAILED, MESSAGE, "Missing token");
        }

        try {

            token = extractToken(token);
            String phone = jwtUtil.extractPhone(token);

            controllerLogUtil.info(
                    log, CONTROLLER, phone,
                    "LOGOUT", REQUEST_RECEIVED,
                    Map.of(PHONE, phone)
            );

            return Map.of(
                    STATUS, SUCCESS,
                    MESSAGE, otpService.logoutUser(phone)
            );

        } catch (Exception e) {
            log.error("JWT parsing failed", e);
            return Map.of(STATUS, FAILED, MESSAGE, "Invalid token");
        }
    }

    // ================================
    // HELPER METHOD
    // ================================
    private String extractToken(String token) {
        if (token.startsWith("Bearer ")) {
            return token.substring(7);
        }
        return token;
    }
}