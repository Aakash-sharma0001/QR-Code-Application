package com.example.demo.service;

import java.io.IOException;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.example.demo.dto.*;
import com.example.demo.model.*;

public interface QRCodeService {

    String saveProfileImage(String userId, MultipartFile file) throws IOException;

    void trackDownload(QRCodeEntity qr);

    QRCodeEntity generateQrWithImageAndSave(QRCodeRequest request);

    EmergencyProfileEntity getProfileByQrUuid(String qrUuid);

    DashboardResponse getDashboardStatsByUser(Long userId);

    List<QRCodeListResponse> getQRCodesByUser(Long userId);

    void deleteQR(Long qrId);

    String saveProfileImageForProfile(Long profileId, MultipartFile file) throws IOException;

    EmergencyProfileEntity getProfile(Long profileId);

    void regenerateQrForProfile(Long profileId);

    QRCodeEntity getQrByImageName(String fileName);
}