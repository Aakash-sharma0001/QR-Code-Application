package com.example.demo.service;

import com.example.demo.dto.EmergencyProfileRequest;
import com.example.demo.dto.QRCodeRequest;
import com.example.demo.model.*;
import com.example.demo.repository.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QrCodeTest {


// ================= MOCKS =================
@Mock
private EmergencyProfileRepository profileRepository;

@Mock
private UserRepository userRepository;

@Mock
private RelationshipRepository relationshipRepository;

@Mock
private QRCodeRepository qrCodeRepository;

@Mock
private QRCodeTypeRepository qrTypeRepository;

@Mock
private QRDownloadLogRepository logRepository;

// ================= SERVICES =================
@InjectMocks
private EmergencyProfileService emergencyService;

@InjectMocks
private QRCodeService qrService;

// =========================================================
// 🔹 EMERGENCY PROFILE TEST
// =========================================================
@Test
void testCreateProfile_success() {

    EmergencyProfileRequest request = new EmergencyProfileRequest();
    request.setUserId(1L);
    request.setRelationshipId(1L);
    request.setFullName("John Doe");
    request.setBloodGroup("O+");
    request.setPrimaryContact("9999999999");

    UserEntity user = new UserEntity();

    RelationshipEntity relation = new RelationshipEntity();
    relation.setName("Father");

    when(userRepository.findById(1L))
            .thenReturn(Optional.of(user));

    when(relationshipRepository.findById(1L))
            .thenReturn(Optional.of(relation));

    when(profileRepository.save(any(EmergencyProfileEntity.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

    EmergencyProfileEntity result =
            emergencyService.createProfile(request);

    assertNotNull(result);
    assertEquals("John Doe", result.getFullName());
    assertEquals("Father",
            result.getRelationship().getName());

    verify(profileRepository, times(1))
            .save(any());
}

// =========================================================
// 🔹 QR CODE TEST
// =========================================================
@Test
void testGenerateQR_success() {

    QRCodeRequest request = new QRCodeRequest();
    request.setProfileId(1L);
    request.setQrTypeId(1L);

    EmergencyProfileEntity profile =
            new EmergencyProfileEntity();

    profile.setFullName("John Doe");
    profile.setBloodGroup("O+");
    profile.setPrimaryContact("9999999999");

    UserEntity user = new UserEntity();
    profile.setUser(user);

    // 🔥 IMPORTANT
    QRCodeTypeEntity qrType =
            new QRCodeTypeEntity("WALLET QR", "Wallet QR");

    when(profileRepository.findById(1L))
            .thenReturn(Optional.of(profile));

    when(qrTypeRepository.findById(1L))
            .thenReturn(Optional.of(qrType));

    when(qrCodeRepository.save(any(QRCodeEntity.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));
    

    // ✅ CALL METHOD
    QRCodeEntity result =
            qrService.generateQrWithImageAndSave(request);

    // ✅ Assertions
    assertNotNull(result);
    assertNotNull(result.getQrUuid());
    assertNotNull(result.getQrImageUrl());

    // 🔥 AUTO SIZE BASED ON TYPE
    assertEquals("SMALL", result.getQrSize());

    assertEquals("ACTIVE", result.getStatus());
    assertEquals(qrType, result.getQrType());

    verify(qrCodeRepository, times(1))
            .save(any());
}

// =========================================================
// 🔹 NEGATIVE TEST
// =========================================================
@Test
void testGenerateQR_profileNotFound() {

    QRCodeRequest request = new QRCodeRequest();
    request.setProfileId(1L);
    request.setQrTypeId(1L);

    when(profileRepository.findById(1L))
            .thenReturn(Optional.empty());

    Exception exception = assertThrows(
            RuntimeException.class,
            () -> qrService.generateQrWithImageAndSave(request)
    );

    assertTrue(
            exception.getMessage()
                    .contains("Profile not found")
    );
}


}
