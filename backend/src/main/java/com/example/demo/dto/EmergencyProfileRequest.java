package com.example.demo.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class EmergencyProfileRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Relationship ID is required")
    private Long relationshipId;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Blood group is required")
    private String bloodGroup;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private String dateOfBirth;

    // =====================================
    // 📱 Primary Contact
    // =====================================

    @NotBlank(message = "Primary contact is required")
    @Pattern(
            regexp = "^(?!(\\d)\\1{9})[6-9]\\d{9}$",
            message = "Enter valid primary contact number"
    )
    private String primaryContact;

    // =====================================
    // 🚨 Emergency Contact 1 (Mandatory)
    // =====================================

    @NotBlank(message = "Emergency contact 1 name is required")
    private String emergencyContactName1;

    @NotBlank(message = "Emergency contact 1 phone is required")
    @Pattern(
            regexp = "^(?!(\\d)\\1{9})[6-9]\\d{9}$",
            message = "Enter valid emergency contact 1 number"
    )
    private String emergencyContactPhone1;

    // =====================================
    // 🚨 Emergency Contact 2 (Optional)
    // =====================================

    private String emergencyContactName2;

    @Pattern(
            regexp = "^$|^(?!(\\d)\\1{9})[6-9]\\d{9}$",
            message = "Enter valid emergency contact 2 number"
    )
    private String emergencyContactPhone2;

    // =====================================
    // 🚨 Emergency Contact 3 (Optional)
    // =====================================

    private String emergencyContactName3;

    @Pattern(
            regexp = "^$|^(?!(\\d)\\1{9})[6-9]\\d{9}$",
            message = "Enter valid emergency contact 3 number"
    )
    private String emergencyContactPhone3;

    // =====================================
    // 🩺 Medical Information
    // =====================================

    private String medicalConditions;

    private String allergies;

    private String medications;

    // =====================================
    // 👨‍⚕️ Doctor Contact
    // =====================================

    @Pattern(
            regexp = "^$|^(?!(\\d)\\1{9})[6-9]\\d{9}$",
            message = "Enter valid doctor contact number"
    )
    private String doctorContact;

    // =====================================
    // 📍 Address
    // =====================================

    private String address;

    // =====================================
    // 🖼️ Profile Image
    // =====================================

    private String profileImageUrl;

    // =====================================
    // ✅ GETTERS
    // =====================================

    public Long getUserId() {
        return userId;
    }

    public Long getRelationshipId() {
        return relationshipId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public String getDateOfBirth() {
        return dateOfBirth;
    }

    public String getPrimaryContact() {
        return primaryContact;
    }

    public String getEmergencyContactName1() {
        return emergencyContactName1;
    }

    public String getEmergencyContactPhone1() {
        return emergencyContactPhone1;
    }

    public String getEmergencyContactName2() {
        return emergencyContactName2;
    }

    public String getEmergencyContactPhone2() {
        return emergencyContactPhone2;
    }

    public String getEmergencyContactName3() {
        return emergencyContactName3;
    }

    public String getEmergencyContactPhone3() {
        return emergencyContactPhone3;
    }

    public String getMedicalConditions() {
        return medicalConditions;
    }

    public String getAllergies() {
        return allergies;
    }

    public String getMedications() {
        return medications;
    }

    public String getDoctorContact() {
        return doctorContact;
    }

    public String getAddress() {
        return address;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    // =====================================
    // ✅ SETTERS
    // =====================================

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setRelationshipId(Long relationshipId) {
        this.relationshipId = relationshipId;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public void setDateOfBirth(String dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public void setPrimaryContact(String primaryContact) {
        this.primaryContact = primaryContact;
    }

    public void setEmergencyContactName1(String emergencyContactName1) {
        this.emergencyContactName1 = emergencyContactName1;
    }

    public void setEmergencyContactPhone1(String emergencyContactPhone1) {
        this.emergencyContactPhone1 = emergencyContactPhone1;
    }

    public void setEmergencyContactName2(String emergencyContactName2) {
        this.emergencyContactName2 = emergencyContactName2;
    }

    public void setEmergencyContactPhone2(String emergencyContactPhone2) {
        this.emergencyContactPhone2 = emergencyContactPhone2;
    }

    public void setEmergencyContactName3(String emergencyContactName3) {
        this.emergencyContactName3 = emergencyContactName3;
    }

    public void setEmergencyContactPhone3(String emergencyContactPhone3) {
        this.emergencyContactPhone3 = emergencyContactPhone3;
    }

    public void setMedicalConditions(String medicalConditions) {
        this.medicalConditions = medicalConditions;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }

    public void setMedications(String medications) {
        this.medications = medications;
    }

    public void setDoctorContact(String doctorContact) {
        this.doctorContact = doctorContact;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
}