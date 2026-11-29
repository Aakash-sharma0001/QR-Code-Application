package com.example.demo.controller;

import com.example.demo.dto.QRCodeRequest;

import com.example.demo.dto.DashboardResponse;
import com.example.demo.dto.QRCodeResponse;
import com.example.demo.dto.QRCodeListResponse;
import com.example.demo.model.QRCodeEntity;
import com.example.demo.model.EmergencyProfileEntity;
import com.example.demo.service.QRCodeService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.core.io.*;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
@RestController
@RequestMapping("/api/qr")
@CrossOrigin(origins = "*")
public class QRCodeController {

    private final QRCodeService qrCodeService;

    public QRCodeController(QRCodeService qrCodeService) {
        this.qrCodeService = qrCodeService;
    }

    // =====================================
    // 🔥 QR GENERATION
    // =====================================
    @PostMapping("/generate")
    public ResponseEntity<QRCodeResponse> generateQR(@RequestBody QRCodeRequest request) {

        QRCodeEntity qr = qrCodeService.generateQrWithImageAndSave(request);

        QRCodeResponse response = new QRCodeResponse(
                qr.getId(),
                qr.getQrUuid(),
                qr.getQrImageUrl(),
                qr.getQrSize(),
                qr.getStatus()
        );

        return ResponseEntity.ok(response);
    }

    // =====================================
    // 📸 Upload Profile Image
    // =====================================
    @PostMapping(value = "/profile/{profileId}/upload-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadProfileImage(
            @PathVariable Long profileId,
            @RequestPart("file") MultipartFile file) {

        try {
            String imageUrl = qrCodeService.saveProfileImageForProfile(profileId, file);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Profile image uploaded successfully");
            response.put("imageUrl", imageUrl);

            return ResponseEntity.ok(response);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to upload image"));
        }
    }

    // =====================================
    // 🔍 Scan QR → Get Profile
    // =====================================
    @GetMapping("/scan/{qrUuid}")
    public ResponseEntity<EmergencyProfileEntity> scanQR(@PathVariable String qrUuid) {

        EmergencyProfileEntity profile = qrCodeService.getProfileByQrUuid(qrUuid);

        if (profile == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(profile);
    }

    // =====================================
    // 🖼️ PREVIEW QR IMAGE
    // =====================================
    @GetMapping("/image/{fileName:.+}")
    public ResponseEntity<Resource> getQrImage(@PathVariable String fileName) {

        try {
            Path path = Paths.get("C:/qr-images/").resolve(fileName).normalize();
            Resource resource = new FileSystemResource(path);

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.IMAGE_PNG)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"" + fileName + "\"")
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // =====================================
    // ⬇️ DOWNLOAD QR IMAGE
    // =====================================
    @GetMapping("/download/{fileName:.+}")
    public ResponseEntity<Resource> downloadQrImage(@PathVariable String fileName) {

        try {
            Path path = Paths.get("C:/qr-images/").resolve(fileName).normalize();
            Resource resource = new FileSystemResource(path);

            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }

            QRCodeEntity qr = qrCodeService.getQrByImageName(fileName);
            qrCodeService.trackDownload(qr);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + fileName + "\"")
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // =====================================
    // 📊 DASHBOARD
    // =====================================
    @GetMapping("/dashboard/user/{userId}")
    public ResponseEntity<DashboardResponse> getDashboardByUser(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                qrCodeService.getDashboardStatsByUser(userId)
        );
    }

    // =====================================
    // 📋 QR LIST BY USER
    // =====================================
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<QRCodeListResponse>> getQRCodesByUser(@PathVariable Long userId) {

        List<QRCodeListResponse> response = qrCodeService.getQRCodesByUser(userId);
        return ResponseEntity.ok(response);
    }

    // =====================================
    // ❌ DELETE QR
    // =====================================
    @DeleteMapping("/{qrId}")
    public ResponseEntity<Map<String, String>> deleteQR(@PathVariable Long qrId) {

        try {
            qrCodeService.deleteQR(qrId);
            return ResponseEntity.ok(Map.of("message", "QR deleted successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete QR"));
        }
    }
}