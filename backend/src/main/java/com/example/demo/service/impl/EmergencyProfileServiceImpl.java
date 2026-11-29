package com.example.demo.service.impl;

import com.example.demo.dto.EmergencyProfileRequest;
import com.example.demo.util.ServiceLogUtil;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.example.demo.dto.ProfileDropdown;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.exception.DuplicateProfileException;
import com.example.demo.repository.EmergencyProfileRepository;
import com.example.demo.model.*;
import com.example.demo.repository.*;

import com.example.demo.service.EmergencyProfileService;
import com.example.demo.service.QRCodeService;
import com.example.demo.model.EmergencyProfileEntity;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;



@Service
public class EmergencyProfileServiceImpl implements EmergencyProfileService {
	private static final Logger log =
	        LoggerFactory.getLogger(EmergencyProfileServiceImpl.class);

	private final ServiceLogUtil serviceLogUtil;

	private static final String PROFILE_NOT_FOUND = "Profile not found";
	private static final String STATUS_ACTIVE = "ACTIVE";
	private static final String STATUS_DELETED = "DELETED";

	private final EmergencyProfileRepository profileRepository;
	private final UserRepository userRepository;
	private final RelationshipRepository relationshipRepository;
	private final QRCodeService qrCodeService;



	// ✅ Constructor
	public EmergencyProfileServiceImpl(
	        EmergencyProfileRepository profileRepository,
	        UserRepository userRepository,
	        RelationshipRepository relationshipRepository,
	        QRCodeService qrCodeService,
	        ServiceLogUtil serviceLogUtil) {

	    this.profileRepository = profileRepository;
	    this.userRepository = userRepository;
	    this.relationshipRepository = relationshipRepository;
	    this.qrCodeService = qrCodeService;
	    this.serviceLogUtil = serviceLogUtil;
	}

	// =====================================
	// 🟢 CREATE PROFILE
	// =====================================
	@Override
	public EmergencyProfileEntity createProfile(EmergencyProfileRequest request) {

	    serviceLogUtil.info(
	            log,
	            "EmergencyProfileService",
	            "CREATE_PROFILE",
	            "STARTED",
	            Map.of("userId", request.getUserId())
	    );

	    if (request.getUserId() == null) {
	        throw new IllegalArgumentException("userId is required");
	    }

	    if (request.getRelationshipId() == null) {
	        throw new IllegalArgumentException("relationshipId is required");
	    }

		// ✅ Prevent duplicate profiles
		if (profileRepository.existsByPrimaryContact(request.getPrimaryContact())) {

			throw new DuplicateProfileException("Profile already exists with this primary contact");
		}

		UserEntity user = userRepository.findById(request.getUserId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

		RelationshipEntity relationship = relationshipRepository.findById(request.getRelationshipId()).orElseThrow(
				() -> new ResourceNotFoundException("Relationship not found with id: " + request.getRelationshipId()));

		EmergencyProfileEntity profile = new EmergencyProfileEntity();

		// =====================================
		// 👤 Basic Details
		// =====================================

		profile.setUser(user);

		profile.setRelationship(relationship);

		profile.setFullName(request.getFullName());

		profile.setBloodGroup(request.getBloodGroup());

		profile.setPrimaryContact(request.getPrimaryContact());

		// =====================================
		// 🚨 Emergency Contact 1
		// =====================================

		profile.setEmergencyContactName1(request.getEmergencyContactName1());

		profile.setEmergencyContactPhone1(request.getEmergencyContactPhone1());

		// =====================================
		// 🚨 Emergency Contact 2
		// =====================================

		profile.setEmergencyContactName2(request.getEmergencyContactName2());

		profile.setEmergencyContactPhone2(request.getEmergencyContactPhone2());

		// =====================================
		// 🚨 Emergency Contact 3
		// =====================================

		profile.setEmergencyContactName3(request.getEmergencyContactName3());

		profile.setEmergencyContactPhone3(request.getEmergencyContactPhone3());

		// =====================================
		// 🩺 Medical Information
		// =====================================

		profile.setMedicalConditions(request.getMedicalConditions());

		profile.setAllergies(request.getAllergies());

		profile.setMedications(request.getMedications());

		// =====================================
		// 👨‍⚕️ Doctor Contact
		// =====================================

		profile.setDoctorContact(request.getDoctorContact());

		// =====================================
		// 📍 Address
		// =====================================

		profile.setAddress(request.getAddress());

		// =====================================
		// 🖼️ Profile Image
		// =====================================

		profile.setProfileImageUrl(request.getProfileImageUrl());

		// =====================================
		// 🎂 DOB
		// =====================================

		if (request.getDateOfBirth() != null && !request.getDateOfBirth().isEmpty()) {

			profile.setDateOfBirth(LocalDate.parse(request.getDateOfBirth()));
		}

		// =====================================
		// ✅ Default Status
		// =====================================

		profile.setStatus(STATUS_ACTIVE);
		serviceLogUtil.info(
		        log,
		        "EmergencyProfileService",
		        "CREATE_PROFILE",
		        "SUCCESS",
		        Map.of("userId", request.getUserId())
		);
		return profileRepository.save(profile);
	}

	// =====================================
	// 🔵 UPDATE PROFILE
	// =====================================
	@Override
	public EmergencyProfileEntity updateProfile(Long profileId, EmergencyProfileRequest request) {
		serviceLogUtil.info(
		        log,
		        "EmergencyProfileService",
		        "UPDATE_PROFILE_STATUS",
		        "STARTED",
		        Map.of("profileId", profileId)
		);

		EmergencyProfileEntity profile = profileRepository.findById(profileId)
				.orElseThrow(() -> new ResourceNotFoundException(PROFILE_NOT_FOUND));

		RelationshipEntity relationship = relationshipRepository.findById(request.getRelationshipId()).orElseThrow(
				() -> new ResourceNotFoundException("Relationship not found with id: " + request.getRelationshipId()));

		profile.setRelationship(relationship);

		// =====================================
		// ✅ Duplicate Check
		// =====================================

		if (!profile.getPrimaryContact().equals(request.getPrimaryContact())
				&& profileRepository.existsByPrimaryContact(request.getPrimaryContact())) {

			throw new DuplicateProfileException("Profile already exists with this primary contact");
		}

		// =====================================
		// 👤 Basic Details
		// =====================================

		profile.setFullName(request.getFullName());

		profile.setBloodGroup(request.getBloodGroup());

		profile.setPrimaryContact(request.getPrimaryContact());

		// =====================================
		// 🚨 Emergency Contact 1
		// =====================================

		profile.setEmergencyContactName1(request.getEmergencyContactName1());

		profile.setEmergencyContactPhone1(request.getEmergencyContactPhone1());

		// =====================================
		// 🚨 Emergency Contact 2
		// =====================================

		profile.setEmergencyContactName2(request.getEmergencyContactName2());

		profile.setEmergencyContactPhone2(request.getEmergencyContactPhone2());

		// =====================================
		// 🚨 Emergency Contact 3
		// =====================================

		profile.setEmergencyContactName3(request.getEmergencyContactName3());

		profile.setEmergencyContactPhone3(request.getEmergencyContactPhone3());

		// =====================================
		// 🩺 Medical Information
		// =====================================

		profile.setMedicalConditions(request.getMedicalConditions());

		profile.setAllergies(request.getAllergies());

		profile.setMedications(request.getMedications());

		// =====================================
		// 👨‍⚕️ Doctor Contact
		// =====================================

		profile.setDoctorContact(request.getDoctorContact());

		// =====================================
		// 📍 Address
		// =====================================

		profile.setAddress(request.getAddress());

		// =====================================
		// 🖼️ Profile Image
		// =====================================

		if (request.getProfileImageUrl() != null && !request.getProfileImageUrl().isEmpty()) {

			profile.setProfileImageUrl(request.getProfileImageUrl());
		}

		// =====================================
		// 🎂 DOB
		// =====================================

		if (request.getDateOfBirth() != null && !request.getDateOfBirth().isEmpty()) {

			profile.setDateOfBirth(LocalDate.parse(request.getDateOfBirth()));
		}

		EmergencyProfileEntity updatedProfile = profileRepository.save(profile);

		// =====================================
		// 🔥 Regenerate QR
		// =====================================

		qrCodeService.regenerateQrForProfile(updatedProfile.getId());
		serviceLogUtil.info(
		        log,
		        "EmergencyProfileService",
		        "UPDATE_PROFILE_STATUS",
		        "SUCCESS",
		        Map.of("profileId", profileId)
		);

		return updatedProfile;
	}

	@Override
	public EmergencyProfileEntity getProfileById(Long profileId) {

		return profileRepository.findById(profileId)
				.orElseThrow(() ->
						new RuntimeException(
								"Profile not found with id: " + profileId
						));
	}

	// =====================================
	// 🟣 GET ALL ACTIVE PROFILES
	// =====================================
	@Override
	public List<EmergencyProfileEntity> getAllProfiles() {

		return profileRepository.findAll().stream()
				.filter(profile ->
						!STATUS_DELETED.equalsIgnoreCase(profile.getStatus()))
				.toList();
	}

	// =====================================
	// 🔴 DELETE PROFILE (SOFT DELETE)
	// =====================================
	@Override
	public void deleteProfile(Long profileId) {
		serviceLogUtil.info(
		        log,
		        "EmergencyProfileService",
		        "DELETE_PROFILE",
		        "STARTED",
		        Map.of("profileId", profileId)
		);

		EmergencyProfileEntity profile = profileRepository.findById(profileId)
				.orElseThrow(() -> new ResourceNotFoundException(PROFILE_NOT_FOUND));

		// ✅ Soft delete
		profile.setStatus(STATUS_DELETED);
		serviceLogUtil.info(
		        log,
		        "EmergencyProfileService",
		        "DELETE_PROFILE",
		        "SUCCESS",
		        Map.of("profileId", profileId)
		);

		profileRepository.save(profile);
	}

	// =====================================
	// 🟡 PROFILE DROPDOWN
	// =====================================
	@Override
	public List<ProfileDropdown> getProfilesByUserId(Long userId) {

		return profileRepository.findByUserId(userId).stream().map(p -> new ProfileDropdown(p.getId(),

				p.getFullName() + " (" + p.getRelationship().getName() + ")",

				p.getStatus(),

				p.getCreatedAt(),

				p.getUpdatedAt())).toList();
	}

	// =====================================
	// 🟠 UPDATE PROFILE STATUS
	// =====================================
	// =====================================
	// 🟠 UPDATE PROFILE STATUS
	// =====================================
	@Override
	public EmergencyProfileEntity updateProfileStatus(
			Long profileId,
			String status) {

		serviceLogUtil.info(
				log,
				"EmergencyProfileService",
				"UPDATE_PROFILE",
				"STARTED",
				Map.of("profileId", profileId)
		);

		EmergencyProfileEntity profile = profileRepository.findById(profileId)
				.orElseThrow(() ->
						new RuntimeException(PROFILE_NOT_FOUND));

		// Convert status to uppercase
		String newStatus = status.toUpperCase();

		// Validate status
		if (!newStatus.equals("ACTIVE")
				&& !newStatus.equals("INACTIVE")
				&& !newStatus.equals("DELETED")) {

			throw new IllegalArgumentException(
					"Invalid status: " + status);
		}

		// Update status
		profile.setStatus(newStatus);

		return profileRepository.save(profile);
	}
}
