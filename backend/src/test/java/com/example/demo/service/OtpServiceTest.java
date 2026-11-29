package com.example.demo.service;

import com.example.demo.model.OtpEntity;
import com.example.demo.model.UserEntity;
import com.example.demo.repository.OtpRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.LoginHistoryRepository;
import com.example.demo.security.JwtUtil;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.dto.JwtResponse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OtpServiceTest {

    @Mock
    private OtpRepository otpRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private LoginHistoryRepository loginHistoryRepository;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private OtpService otpService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    // ---------------- REGISTER USER TESTS ----------------

    @Test
    void testRegisterUser_Success() {

        RegisterRequest request = new RegisterRequest();
        request.setPhone("9876543210");
        request.setName("Test User");
        request.setEmail("test@gmail.com");
        request.setCity("Bangalore");

        when(userRepository.existsByPhone("9876543210")).thenReturn(false);

        Map<String, Object> result = (Map<String, Object>) otpService.registerUser(request);

        assertEquals("SUCCESS", result.get("status"));
        assertEquals("OTP sent for verification", result.get("message"));
        assertNotNull(result.get("otp"));

        verify(userRepository, times(1)).save(any(UserEntity.class));
        verify(otpRepository, times(1)).save(any(OtpEntity.class));
    }

    @Test
    void testRegisterUser_UserAlreadyExists() {

        RegisterRequest request = new RegisterRequest();
        request.setPhone("9876543210");

        when(userRepository.existsByPhone("9876543210")).thenReturn(true);

        Map<String, Object> result = (Map<String, Object>) otpService.registerUser(request);

        assertEquals("SUCCESS", result.get("status"));
        assertEquals("OTP sent for verification", result.get("message"));
        assertNotNull(result.get("otp"));

        verify(userRepository, never()).save(any());
        verify(otpRepository, times(1)).save(any(OtpEntity.class));
    }

    // ---------------- SEND OTP TESTS ----------------

    @Test
    void testSendOtp_InvalidPhone() {

        Map<String, Object> result = (Map<String, Object>) otpService.sendOtp("123");

        assertEquals("FAILED", result.get("status"));
        assertEquals("Invalid phone number", result.get("message"));
    }

    @Test
    void testSendOtp_ValidPhone() {

        Map<String, Object> result = (Map<String, Object>) otpService.sendOtp("9876543210");

        assertEquals("SUCCESS", result.get("status"));
        assertEquals("OTP sent for verification", result.get("message"));
        assertNotNull(result.get("otp"));

        verify(otpRepository, times(1)).save(any(OtpEntity.class));
    }

    // ---------------- VERIFY OTP TESTS ----------------

    @Test
    void testVerifyOtp_Success() {

        OtpEntity otp = new OtpEntity();
        otp.setPhone("9876543210");
        otp.setOtp("123456");
        otp.setExpiryTime(LocalDateTime.now().plusMinutes(5));

        UserEntity user = new UserEntity();
        user.setPhone("9876543210");
        user.setVerified(false);

        when(otpRepository.findTopByPhoneOrderByExpiryTimeDesc("9876543210"))
                .thenReturn(Optional.of(otp));

        when(userRepository.findByPhone("9876543210"))
                .thenReturn(Optional.of(user));

        when(jwtUtil.generateToken("9876543210"))
                .thenReturn("mock-token");

        Object result = otpService.verifyOtpAndLogin("9876543210", "123456");

        assertTrue(result instanceof JwtResponse);

        verify(userRepository, times(1)).save(user); // verify isVerified updated
        verify(loginHistoryRepository, times(1)).save(any());
    }

    @Test
    void testVerifyOtp_UserNotFound() {

        OtpEntity otp = new OtpEntity();
        otp.setPhone("9876543210");
        otp.setOtp("123456");
        otp.setExpiryTime(LocalDateTime.now().plusMinutes(5));

        when(otpRepository.findTopByPhoneOrderByExpiryTimeDesc("9876543210"))
                .thenReturn(Optional.of(otp));

        when(userRepository.findByPhone("9876543210"))
                .thenReturn(Optional.empty());

        Object result = otpService.verifyOtpAndLogin("9876543210", "123456");

        assertTrue(result.toString().contains("User not found"));
    }

    @Test
    void testVerifyOtp_InvalidOtp() {

        OtpEntity otp = new OtpEntity();
        otp.setPhone("9876543210");
        otp.setOtp("999999");
        otp.setExpiryTime(LocalDateTime.now().plusMinutes(5));

        when(otpRepository.findTopByPhoneOrderByExpiryTimeDesc("9876543210"))
                .thenReturn(Optional.of(otp));

        Object result = otpService.verifyOtpAndLogin("9876543210", "123456");

        assertTrue(result.toString().contains("Invalid or expired OTP"));
    }

    @Test
    void testVerifyOtp_ExpiredOtp() {

        OtpEntity otp = new OtpEntity();
        otp.setPhone("9876543210");
        otp.setOtp("123456");
        otp.setExpiryTime(LocalDateTime.now().minusMinutes(5));

        when(otpRepository.findTopByPhoneOrderByExpiryTimeDesc("9876543210"))
                .thenReturn(Optional.of(otp));

        Object result = otpService.verifyOtpAndLogin("9876543210", "123456");

        assertTrue(result.toString().contains("Invalid or expired OTP"));
    }

    @Test
    void testVerifyOtp_NotFound() {

        when(otpRepository.findTopByPhoneOrderByExpiryTimeDesc("9876543210"))
                .thenReturn(Optional.empty());

        Object result = otpService.verifyOtpAndLogin("9876543210", "123456");

        assertTrue(result.toString().contains("Invalid or expired OTP"));
    }
}