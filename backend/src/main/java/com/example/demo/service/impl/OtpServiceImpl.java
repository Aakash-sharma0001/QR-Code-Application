package com.example.demo.service.impl;

import com.example.demo.model.OtpEntity;
import com.example.demo.model.UserEntity;
import com.example.demo.model.LoginHistoryEntity;
import com.example.demo.repository.OtpRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.LoginHistoryRepository;
import com.example.demo.security.JwtUtil;
import com.example.demo.dto.JwtResponse;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.service.OtpService;
import com.example.demo.util.ServiceLogUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;
import java.util.Map;
import java.util.HashMap;

@Service
public class OtpServiceImpl implements OtpService {
	private final ServiceLogUtil serviceLogUtil;
    private static final Logger log = LoggerFactory.getLogger(OtpServiceImpl.class);
    private static final Random RANDOM = new Random();

    private static final String STATUS = "status";
    private static final String MESSAGE = "message";

    private static final String STATUS_SUCCESS = "SUCCESS";
    private static final String STATUS_FAILED = "FAILED";

    private final OtpRepository otpRepository;
    private final UserRepository userRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final JwtUtil jwtUtil;

    public OtpServiceImpl(
            OtpRepository otpRepository,
            UserRepository userRepository,
            LoginHistoryRepository loginHistoryRepository,
            JwtUtil jwtUtil,
            ServiceLogUtil serviceLogUtil) {

        this.otpRepository = otpRepository;
        this.userRepository = userRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.jwtUtil = jwtUtil;
        this.serviceLogUtil = serviceLogUtil;
    }

    // ================================
    // REGISTER USER (FIXED)
    // ================================
    @Override

    public Map<String, Object> registerUser(RegisterRequest request) {

        String phone = request.getPhone();
        serviceLogUtil.info(
                log,
                "OtpService",
                "REGISTER_USER",
                "STARTED",
                Map.of("phone", phone)
        );

        // If user exists → just send OTP
        if (userRepository.existsByPhone(phone)) {
            return sendOtp(phone);
        }

        // Create new user
        UserEntity user = new UserEntity();
        user.setPhone(phone);
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setCity(request.getCity());
        user.setCreatedAt(LocalDateTime.now());
        user.setVerified(false);

        userRepository.save(user);

        Map<String, Object> otpResponse = sendOtp(phone);

        Map<String, Object> response = new HashMap<>();
        response.put(STATUS, STATUS_SUCCESS);
        response.put(MESSAGE, "OTP sent for verification");
        response.put("otp", otpResponse.get("otp"));
        serviceLogUtil.info(
                log,
                "OtpService",
                "REGISTER_USER",
                "SUCCESS",
                Map.of("phone", phone)
        );

        return response;
    }
    @Override
   		public Map<String, Object> checkPhone(String phone) {

        if (phone == null || !phone.matches("\\d{10}")) {
            return Map.of(
                    STATUS, STATUS_FAILED,
                    MESSAGE, "Invalid phone number"
            );
        }

        boolean exists = userRepository.existsByPhone(phone);

        return Map.of(
                STATUS, STATUS_SUCCESS,
                "userExists", exists,
                MESSAGE, exists ? "User exists" : "New user"
        );
    }

    // ================================
    // SEND OTP (FIX MESSAGE)
    // ================================
   		@Override

    public Map<String, Object> sendOtp(String phone) {
   			serviceLogUtil.info(
   			        log,
   			        "OtpService",
   			        "SEND_OTP",
   			        "STARTED",
   			        Map.of("phone", phone)
   			);

        if (phone == null || !phone.matches("\\d{10}")) {
            return Map.of(STATUS, STATUS_FAILED, MESSAGE, "Invalid phone number");
        }

        otpRepository.deleteByPhone(phone);

        String otp = generateOtp();

        OtpEntity entity = new OtpEntity();
        entity.setPhone(phone);
        entity.setOtp(otp);
        entity.setExpiryTime(LocalDateTime.now().plusMinutes(5));

        otpRepository.save(entity);

        log.info("OTP for {} is {}", phone, otp);
        serviceLogUtil.info(
                log,
                "OtpService",
                "SEND_OTP",
                "SUCCESS",
                Map.of("phone", phone)
        );
        return Map.of(
                STATUS, STATUS_SUCCESS,
                MESSAGE, "OTP sent for verification", // ✅ FIXED (important for test)
                "otp", otp
        );
    }

    private String generateOtp() {
        return String.valueOf(100000 + RANDOM.nextInt(900000));
    }

    // ================================
    // VERIFY OTP (NO CHANGE)
    // ================================
    @Override

    public Object verifyOtpAndLogin(String phone, String enteredOtp) {
    	serviceLogUtil.info(
    	        log,
    	        "OtpService",
    	        "VERIFY_OTP",
    	        "STARTED",
    	        Map.of("phone", phone)
    	);

        OtpEntity otp = otpRepository
                .findTopByPhoneOrderByExpiryTimeDesc(phone)
                .orElse(null);

        if (otp == null ||
                !otp.getOtp().equals(enteredOtp) ||
                otp.getExpiryTime().isBefore(LocalDateTime.now())) {

            return Map.of(STATUS, STATUS_FAILED, MESSAGE, "Invalid or expired OTP");
        }

        otpRepository.deleteByPhone(phone);

        Optional<UserEntity> userOptional = userRepository.findByPhone(phone);

        if (userOptional.isEmpty()) {
            return Map.of(STATUS, STATUS_FAILED, MESSAGE, "User not found");
        }

        UserEntity user = userOptional.get();

        if (!user.isVerified()) {
            user.setVerified(true);
            userRepository.save(user);
        }

        LoginHistoryEntity history = new LoginHistoryEntity();
        history.setUser(user);
        history.setLoginTime(LocalDateTime.now());
        history.setStatus(STATUS_SUCCESS);
        loginHistoryRepository.save(history);

        String token = jwtUtil.generateToken(phone);
        serviceLogUtil.info(
                log,
                "OtpService",
                "VERIFY_OTP",
                "SUCCESS",
                Map.of("phone", phone)
        );
        return new JwtResponse("Login successful", token, user.getId());
    }
    @Override
    public String logoutUser(String phone) {
    	serviceLogUtil.info(
    	        log,
    	        "OtpService",
    	        "LOGOUT",
    	        "STARTED",
    	        Map.of("phone", phone)
    	);

        Optional<UserEntity> userOptional = userRepository.findByPhone(phone);

        if (userOptional.isEmpty()) {
            return "User not found";
        }

        UserEntity user = userOptional.get();

        Optional<LoginHistoryEntity> historyOptional =
                loginHistoryRepository.findTopByUserIdOrderByLoginTimeDesc(user.getId());

        if (historyOptional.isEmpty()) {
            return "No login record found";
        }

        LoginHistoryEntity history = historyOptional.get();
        history.setLogoutTime(LocalDateTime.now());
        history.setStatus("LOGOUT");

        loginHistoryRepository.save(history);
        serviceLogUtil.info(
                log,
                "OtpService",
                "LOGOUT",
                "SUCCESS",
                Map.of("phone", phone)
        );
        return "Logout successful";
    }
}