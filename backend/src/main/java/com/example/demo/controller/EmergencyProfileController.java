package com.example.demo.controller;

import com.example.demo.dto.EmergencyProfileRequest;
import com.example.demo.dto.ProfileDropdown;
import com.example.demo.dto.ProfileStatusRequest;
import com.example.demo.model.EmergencyProfileEntity;
import com.example.demo.service.EmergencyProfileService;
import com.example.demo.util.ControllerLogUtil;

import jakarta.validation.Valid;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class EmergencyProfileController {

    private static final Logger log =
            LoggerFactory.getLogger(EmergencyProfileController.class);

    private static final String MESSAGE = "message";

    private final EmergencyProfileService profileService;
    private final ControllerLogUtil controllerLogUtil;

    public EmergencyProfileController(
            EmergencyProfileService profileService,
            ControllerLogUtil controllerLogUtil) {

        this.profileService = profileService;
        this.controllerLogUtil = controllerLogUtil;
    }

    // ================= CREATE PROFILE =================
    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createProfile(
            @Valid @RequestBody EmergencyProfileRequest request) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(request.getUserId()),
                "CREATE_PROFILE",
                "REQUEST_RECEIVED",
                Map.of("userId", request.getUserId())
        );

        EmergencyProfileEntity profile =
                profileService.createProfile(request);

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(request.getUserId()),
                "CREATE_PROFILE",
                "SUCCESS",
                Map.of("profileId", profile.getId())
        );

        return ResponseEntity.ok(Map.of(
                "profileId", profile.getId(),
                MESSAGE, "Profile created successfully"
        ));
    }

    // ================= UPDATE PROFILE =================
    @PutMapping("/{profileId}")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @PathVariable Long profileId,
            @Valid @RequestBody EmergencyProfileRequest request) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "UPDATE_PROFILE",
                "REQUEST_RECEIVED",
                Map.of("profileId", profileId)
        );

        EmergencyProfileEntity updatedProfile =
                profileService.updateProfile(profileId, request);

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "UPDATE_PROFILE",
                "SUCCESS",
                Map.of("profileId", updatedProfile.getId())
        );

        return ResponseEntity.ok(Map.of(
                "profileId", updatedProfile.getId(),
                MESSAGE, "Profile updated successfully"
        ));
    }

    // ================= GET ALL PROFILES =================
    @GetMapping("/profiles")
    public ResponseEntity<List<EmergencyProfileEntity>> getProfiles() {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                "SYSTEM",
                "GET_ALL_PROFILES",
                "REQUEST_RECEIVED",
                Map.of()
        );

        return ResponseEntity.ok(
                profileService.getAllProfiles());
    }

    // ================= GET PROFILE BY ID =================
    @GetMapping("/{profileId}")
    public ResponseEntity<EmergencyProfileEntity> getProfileById(
            @PathVariable Long profileId) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "GET_PROFILE_BY_ID",
                "REQUEST_RECEIVED",
                Map.of("profileId", profileId)
        );

        EmergencyProfileEntity profile =
                profileService.getProfileById(profileId);

        return ResponseEntity.ok(profile);
    }

    // ================= DELETE PROFILE =================
    @DeleteMapping("/{profileId}")
    public ResponseEntity<Map<String, String>> deleteProfile(
            @PathVariable Long profileId) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "DELETE_PROFILE",
                "REQUEST_RECEIVED",
                Map.of("profileId", profileId)
        );

        profileService.deleteProfile(profileId);

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "DELETE_PROFILE",
                "SUCCESS",
                Map.of("profileId", profileId)
        );

        return ResponseEntity.ok(Map.of(
                MESSAGE, "Profile deleted successfully"
        ));
    }

    // ================= USER PROFILE DROPDOWN =================
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ProfileDropdown>> getProfilesByUser(
            @PathVariable Long userId) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(userId),
                "GET_USER_PROFILES",
                "REQUEST_RECEIVED",
                Map.of("userId", userId)
        );

        return ResponseEntity.ok(
                profileService.getProfilesByUserId(userId));
    }

    // ================= UPDATE STATUS =================
    @PutMapping("/status/{profileId}")
    public ResponseEntity<EmergencyProfileEntity> updateStatus(
            @PathVariable Long profileId,
            @RequestBody ProfileStatusRequest request) {

        controllerLogUtil.info(
                log,
                "EmergencyProfileController",
                String.valueOf(profileId),
                "UPDATE_STATUS",
                "REQUEST_RECEIVED",
                Map.of(
                        "profileId", profileId,
                        "status", request.getStatus()
                )
        );

        EmergencyProfileEntity updatedProfile =
                profileService.updateProfileStatus(
                        profileId,
                        request.getStatus()
                );

        return ResponseEntity.ok(updatedProfile);
    }
}