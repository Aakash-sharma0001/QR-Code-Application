package com.example.demo.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "emergency_profiles")
public class EmergencyProfileEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🔗 Many profiles → One user
    @ManyToOne
    @JoinColumn(name = "user_id")
    private UserEntity user;

    // 🔗 Many profiles → One relationship
    @ManyToOne
    @JoinColumn(name = "relationship_id")
    private RelationshipEntity relationship;

    private String fullName;

    private String bloodGroup;

    private LocalDate dateOfBirth;

    // ✅ Primary Contact
    @Column(unique = true)
    private String primaryContact;

    @Column(name = "emergency_contact_name1")
    private String emergencyContactName1;

    @Column(name = "emergency_contact_phone1")
    private String emergencyContactPhone1;

    @Column(name = "emergency_contact_name2")
    private String emergencyContactName2;

    @Column(name = "emergency_contact_phone2")
    private String emergencyContactPhone2;

    @Column(name = "emergency_contact_name3")
    private String emergencyContactName3;

    @Column(name = "emergency_contact_phone3")
    private String emergencyContactPhone3;

    // ✅ Medical Information
    private String medicalConditions;

    private String allergies;

    private String medications;

    // ✅ Doctor
    private String doctorContact;

    // ✅ Address
    private String address;

    // ✅ Profile Status
    private String status = "ACTIVE";

    // ✅ Timestamp Handling
    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    // ✅ Profile Image
    @Column(name = "profile_image_url")
    private String profileImageUrl;

    // ================= GETTERS & SETTERS =================

    public Long getId() {
        return id;
    }

    public UserEntity getUser() {
        return user;
    }

    public void setUser(UserEntity user) {
        this.user = user;
    }

    public RelationshipEntity getRelationship() {
        return relationship;
    }

    public void setRelationship(RelationshipEntity relationship) {
        this.relationship = relationship;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getPrimaryContact() {
        return primaryContact;
    }

    public void setPrimaryContact(String primaryContact) {
        this.primaryContact = primaryContact;
    }

    // =====================================
    // 🚨 Emergency Contact 1
    // =====================================

    public String getEmergencyContactName1() {
        return emergencyContactName1;
    }

    public void setEmergencyContactName1(String emergencyContactName1) {
        this.emergencyContactName1 = emergencyContactName1;
    }

    public String getEmergencyContactPhone1() {
        return emergencyContactPhone1;
    }

    public void setEmergencyContactPhone1(String emergencyContactPhone1) {
        this.emergencyContactPhone1 = emergencyContactPhone1;
    }

    // =====================================
    // 🚨 Emergency Contact 2
    // =====================================

    public String getEmergencyContactName2() {
        return emergencyContactName2;
    }

    public void setEmergencyContactName2(String emergencyContactName2) {
        this.emergencyContactName2 = emergencyContactName2;
    }

    public String getEmergencyContactPhone2() {
        return emergencyContactPhone2;
    }

    public void setEmergencyContactPhone2(String emergencyContactPhone2) {
        this.emergencyContactPhone2 = emergencyContactPhone2;
    }

    // =====================================
    // 🚨 Emergency Contact 3
    // =====================================

    public String getEmergencyContactName3() {
        return emergencyContactName3;
    }

    public void setEmergencyContactName3(String emergencyContactName3) {
        this.emergencyContactName3 = emergencyContactName3;
    }

    public String getEmergencyContactPhone3() {
        return emergencyContactPhone3;
    }

    public void setEmergencyContactPhone3(String emergencyContactPhone3) {
        this.emergencyContactPhone3 = emergencyContactPhone3;
    }

    // =====================================
    // 🩺 Medical Information
    // =====================================

    public String getMedicalConditions() {
        return medicalConditions;
    }

    public void setMedicalConditions(String medicalConditions) {
        this.medicalConditions = medicalConditions;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }

    public String getMedications() {
        return medications;
    }

    public void setMedications(String medications) {
        this.medications = medications;
    }

    // =====================================
    // 👨‍⚕️ Doctor
    // =====================================

    public String getDoctorContact() {
        return doctorContact;
    }

    public void setDoctorContact(String doctorContact) {
        this.doctorContact = doctorContact;
    }

    // =====================================
    // 📍 Address
    // =====================================

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    // =====================================
    // 📌 Status
    // =====================================

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // =====================================
    // 🕒 Timestamps
    // =====================================

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // =====================================
    // 🖼️ Profile Image
    // =====================================

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }
}