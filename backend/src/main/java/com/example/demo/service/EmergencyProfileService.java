package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.EmergencyProfileRequest;
import com.example.demo.dto.ProfileDropdown;
import com.example.demo.model.EmergencyProfileEntity;

public interface EmergencyProfileService {

    EmergencyProfileEntity createProfile(EmergencyProfileRequest request);

    EmergencyProfileEntity updateProfile(
            Long profileId,
            EmergencyProfileRequest request);
    EmergencyProfileEntity getProfileById(Long profileId);

    List<EmergencyProfileEntity> getAllProfiles();

    void deleteProfile(Long profileId);

    List<ProfileDropdown> getProfilesByUserId(Long userId);

    EmergencyProfileEntity updateProfileStatus(
            Long profileId,
            String status);
}