package com.example.demo.service.impl;

import com.example.demo.dto.*;
import com.example.demo.util.ServiceLogUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.example.demo.enums.QrSize;
import com.example.demo.exception.*;
import com.example.demo.model.*;
import com.example.demo.repository.*;

import com.google.zxing.*;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.awt.*;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.util.List;

import javax.imageio.ImageIO;

import java.io.IOException;
import java.nio.file.*;

import java.util.*;

import com.example.demo.service.QRCodeService;

@Service
public class QRCodeServiceImpl implements QRCodeService {
	private static final Logger log =
	        LoggerFactory.getLogger(QRCodeServiceImpl.class);

	private final ServiceLogUtil serviceLogUtil;

    private final QRCodeRepository qrCodeRepository;
    private final EmergencyProfileRepository profileRepository;
    private final QRCodeTypeRepository qrTypeRepository;
    private final UserRepository userRepository;
    private final QRDownloadLogRepository logRepository;

    private static final String QR_DIRECTORY = "C:/qr-images/";
    private static final String PROFILE_IMAGE_DIRECTORY = "C:/uploads/profile-images/";
    private static final String BASE_URL = "https://fredericka-unliquid-suzanna.ngrok-free.dev/";

    private static final String STATUS_ACTIVE = "ACTIVE";

    // ✅ Constants (Sonar fix)
    private static final String ERR_QR_NOT_FOUND = "QR not found";
    private static final String ERR_PROFILE_NOT_FOUND = "Profile not found";
    private static final String ERR_QR_TYPE_NOT_FOUND = "QR Type not found";

    public QRCodeServiceImpl(
            QRCodeRepository qrCodeRepository,
            EmergencyProfileRepository profileRepository,
            QRCodeTypeRepository qrTypeRepository,
            UserRepository userRepository,
            QRDownloadLogRepository logRepository,
            ServiceLogUtil serviceLogUtil) {
        this.qrCodeRepository = qrCodeRepository;
        this.profileRepository = profileRepository;
        this.qrTypeRepository = qrTypeRepository;
        this.userRepository = userRepository;
        this.logRepository = logRepository;
        this.serviceLogUtil = serviceLogUtil;
    }

    // =====================================
    // 📸 Upload Profile Image
    // =====================================
    public String saveProfileImage(String userId, MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files allowed");
        }

        long maxSize = 2L * 1024 * 1024;
        if (file.getSize() > maxSize) {
            throw new IllegalArgumentException("File size exceeds 2MB");
        }

        String fileName = userId + "_" + System.currentTimeMillis() + ".jpg";

        Path dir = Paths.get(PROFILE_IMAGE_DIRECTORY);
        Files.createDirectories(dir);

        Path path = dir.resolve(fileName);
        Files.write(path, file.getBytes());

        String imageUrl = BASE_URL + "profile-images/" + fileName;

        UserEntity user = userRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new ResourceNotFoundException(ERR_PROFILE_NOT_FOUND));

        user.setProfileImageUrl(imageUrl);
        userRepository.save(user);

        return imageUrl;
    }

    // =====================================
    // 📥 Track Download
    // =====================================
    @Transactional
    public void trackDownload(QRCodeEntity qr) {

        if (qr == null) {
            throw new IllegalArgumentException("QR cannot be null");
        }

        QRDownloadLog log = new QRDownloadLog();
        log.setQr(qr);
        log.setProfile(qr.getProfile());
        log.setQrType(qr.getQrType());

        logRepository.save(log);

        logRepository.flush();

        qr.setDownloadCount(qr.getDownloadCount() + 1);
        qrCodeRepository.save(qr);
    }

    // =====================================
    // 🔳 Generate QR
    // =====================================
    public QRCodeEntity generateQrWithImageAndSave(QRCodeRequest request) {
    	serviceLogUtil.info(
    	        log,
    	        "QRCodeService",
    	        "GENERATE_QR",
    	        "STARTED",
    	        Map.of("profileId", request.getProfileId())
    	);
        EmergencyProfileEntity profile = profileRepository.findById(request.getProfileId())
                .orElseThrow(() -> new ResourceNotFoundException(ERR_PROFILE_NOT_FOUND));

        QRCodeTypeEntity qrType = qrTypeRepository.findById(request.getQrTypeId())
                .orElseThrow(() -> new ResourceNotFoundException(ERR_QR_TYPE_NOT_FOUND));

        String uuid = UUID.randomUUID().toString();

        String qrTypeName = qrType.getName().trim().toUpperCase();

        String sizeValue;

        switch (qrTypeName) {

            case "WALLET QR", "ID CARD QR":
                sizeValue = "SMALL";
                break;

            case "HELMET QR":
                sizeValue = "MEDIUM";
                break;

            case "STICKER QR", "VEHICLE STICKER":
                sizeValue = "LARGE";
                break;

            default:
                sizeValue = "MEDIUM";
        }

        int size = QrSize.valueOf(sizeValue).getPixels();

        try {

            String qrText = buildQrText(profile, uuid);

            Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
            hints.put(EncodeHintType.MARGIN, 1);

            BitMatrix matrix = new QRCodeWriter()
                    .encode(qrText, BarcodeFormat.QR_CODE, size, size, hints);

            BufferedImage qrImage = generateQrImage(matrix, size);

            BufferedImage profileImage = getProfileImage(profile);

            overlayProfileImage(qrImage, profileImage, size);

            Files.createDirectories(Paths.get(QR_DIRECTORY));

            String fileName = uuid + ".png";

            Path filePath = Paths.get(QR_DIRECTORY, fileName);

            ImageIO.write(qrImage, "PNG", filePath.toFile());

            QRCodeEntity qr = new QRCodeEntity();

            qr.setQrUuid(uuid);
            qr.setProfile(profile);
            qr.setQrType(qrType);
            qr.setQrSize(sizeValue);
            qr.setStatus(STATUS_ACTIVE);

            qr.setQrImageUrl(
                    BASE_URL + "api/qr/image/" + fileName
            );

            QRCodeEntity savedQr = qrCodeRepository.save(qr);

            qrCodeRepository.flush();
            serviceLogUtil.info(
                    log,
                    "QRCodeService",
                    "GENERATE_QR",
                    "SUCCESS",
                    Map.of("profileId", request.getProfileId())
            );

            return savedQr;

        } catch (Exception e) {
            throw new QRCodeGenerationException(
                    "QR generation failed", e
            );
        }
    }

    // =====================================
    // 🔍 Get Profile
    // =====================================
    public EmergencyProfileEntity getProfileByQrUuid(String qrUuid) {
        QRCodeEntity qr = qrCodeRepository.findByQrUuid(qrUuid)
                .orElseThrow(() -> new ResourceNotFoundException(ERR_QR_NOT_FOUND));
        return qr.getProfile();
    }

    // =====================================
    // 📊 Dashboard
    // =====================================
    public DashboardResponse getDashboardStatsByUser(Long userId) {

        long totalQRCodes = qrCodeRepository.countByProfile_User_Id(userId);

        long activeQRCodes =
                qrCodeRepository.countByProfile_User_IdAndStatus(
                        userId,
                        STATUS_ACTIVE);

        long totalDownloads =
                logRepository.countByProfile_User_Id(userId);

        return new DashboardResponse(totalDownloads, totalQRCodes, activeQRCodes);
    }

    // =====================================
    // 📋 Get QRs by User
    // =====================================
    public List<QRCodeListResponse> getQRCodesByUser(Long userId) {

        List<QRCodeEntity> qrList =
                qrCodeRepository.findByProfile_User_Id(userId)
                        .stream()
                        .filter(qr ->
                                qr.getProfile() != null
                                        &&
                                        STATUS_ACTIVE.equalsIgnoreCase(
                                                qr.getProfile().getStatus()))
                        .toList();

        return qrList.stream().map(qr ->
                new QRCodeListResponse.Builder()
                        .profileId(qr.getProfile().getId())
                        .qrId(qr.getId())
                        .relationshipName(
                                qr.getProfile()
                                        .getRelationship()
                                        .getName())
                        .qrImageUrl(qr.getQrImageUrl())
                        .status(qr.getStatus())
                        .qrSize(qr.getQrSize())
                        .qrType(qr.getQrType().getName())
                        .downloadCount(qr.getDownloadCount())
                        .createdAt(qr.getCreatedAt())
                        .build()
        ).toList();
    }

    // =====================================
    // ❌ DELETE QR
    // =====================================
    @Transactional
    public void deleteQR(Long qrId) {
    	serviceLogUtil.info(
    	        log,
    	        "QRCodeService",
    	        "DELETE_QR",
    	        "STARTED",
    	        Map.of("qrId", qrId)
    	);

        QRCodeEntity qr = qrCodeRepository.findById(qrId)
                .orElseThrow(() -> new ResourceNotFoundException(ERR_QR_NOT_FOUND));

        logRepository.deleteByQr(qr);
        serviceLogUtil.info(
                log,
                "QRCodeService",
                "DELETE_QR",
                "SUCCESS",
                Map.of("qrId", qrId)
        );
        qrCodeRepository.delete(qr);
    }

    // =====================================
    // 🔧 Helpers
    // =====================================

    private String buildQrText(EmergencyProfileEntity profile, String uuid) {

        StringBuilder text = new StringBuilder();

        text.append("!! EMERGENCY INFORMATION !!\n\n");

        text.append("Name: ")
                .append(safe(profile.getFullName()))
                .append("\n");

        text.append("Blood Group: ")
                .append(safe(profile.getBloodGroup()))
                .append("\n");

        text.append("Primary Contact: tel:")
                .append(safe(profile.getPrimaryContact()))
                .append("\n\n");

        if (profile.getEmergencyContactPhone1() != null &&
                !profile.getEmergencyContactPhone1().isEmpty()) {

            text.append("Emergency Contact 1: ");

            if (profile.getEmergencyContactName1() != null &&
                    !profile.getEmergencyContactName1().isEmpty()) {

                text.append(profile.getEmergencyContactName1())
                        .append(" - ");
            }

            text.append("tel:")
                    .append(profile.getEmergencyContactPhone1())
                    .append("\n");
        }

        text.append("Medical Condition: ")
                .append(safe(profile.getMedicalConditions()))
                .append("\n");

        text.append("City: ")
                .append(safe(profile.getAddress()))
                .append("\n\n");

        text.append("More info:\n")
                .append(BASE_URL)
                .append("profile/")
                .append(uuid);

        return text.toString();
    }

    private BufferedImage generateQrImage(BitMatrix matrix, int size) {
        BufferedImage image = new BufferedImage(size, size, BufferedImage.TYPE_INT_RGB);

        int qrColor = new Color(0, 102, 204).getRGB();
        int bgColor = Color.WHITE.getRGB();

        for (int x = 0; x < size; x++) {
            for (int y = 0; y < size; y++) {
                image.setRGB(x, y, matrix.get(x, y) ? qrColor : bgColor);
            }
        }
        return image;
    }

    private void overlayProfileImage(BufferedImage qrImage, BufferedImage profileImage, int size) {

        int overlaySize = size / 3;

        Image scaled = profileImage.getScaledInstance(
                overlaySize, overlaySize, Image.SCALE_SMOOTH);

        BufferedImage overlay = new BufferedImage(
                overlaySize, overlaySize, BufferedImage.TYPE_INT_ARGB);

        Graphics2D g2d = overlay.createGraphics();
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.setClip(new Ellipse2D.Float(0, 0, overlaySize, overlaySize));
        g2d.drawImage(scaled, 0, 0, overlaySize, overlaySize, null);
        g2d.dispose();

        Graphics2D g = qrImage.createGraphics();

        int x = (size - overlaySize) / 2;
        int y = (size - overlaySize) / 2;

        g.setColor(Color.WHITE);
        g.fillOval(x - 8, y - 8, overlaySize + 16, overlaySize + 16);
        g.drawImage(overlay, x, y, null);
        g.dispose();
    }

    private BufferedImage getProfileImage(EmergencyProfileEntity profile) {
        try {
            if (profile.getProfileImageUrl() != null) {
                String fileName = profile.getProfileImageUrl()
                        .substring(profile.getProfileImageUrl().lastIndexOf("/") + 1);

                Path path = Paths.get(PROFILE_IMAGE_DIRECTORY, fileName);

                if (Files.exists(path)) {
                    return ImageIO.read(path.toFile());
                }
            }
        } catch (Exception e) {
            return getDefaultImage();
        }

        return getDefaultImage();
    }

    private BufferedImage getDefaultImage() {
        BufferedImage img = new BufferedImage(100, 100, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(Color.GRAY);
        g.fillRect(0, 0, 100, 100);
        g.dispose();
        return img;
    }

    private String safe(String value) {
        return value != null ? value : "N/A";
    }

    public String saveProfileImageForProfile(Long profileId, MultipartFile file) throws IOException {
    	serviceLogUtil.info(
    	        log,
    	        "QRCodeService",
    	        "SAVE_PROFILE_IMAGE",
    	        "STARTED",
    	        Map.of("profileId", profileId)
    	);

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image files allowed");
        }

        long maxSize = 2L * 1024 * 1024;
        if (file.getSize() > maxSize) {
            throw new IllegalArgumentException("File size exceeds 2MB");
        }

        EmergencyProfileEntity profile = profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException(ERR_PROFILE_NOT_FOUND));

        String fileName = profileId + "_" + System.currentTimeMillis() + ".jpg";

        Path dir = Paths.get(PROFILE_IMAGE_DIRECTORY);
        Files.createDirectories(dir);

        Path path = dir.resolve(fileName);
        Files.write(path, file.getBytes());

        String imageUrl = BASE_URL + "profile-images/" + fileName;

        profile.setProfileImageUrl(imageUrl);
        profileRepository.save(profile);
        serviceLogUtil.info(
                log,
                "QRCodeService",
                "SAVE_PROFILE_IMAGE",
                "SUCCESS",
                Map.of("profileId", profileId)
        );

        return imageUrl;
    }

    public EmergencyProfileEntity getProfile(Long profileId) {
        return profileRepository.findById(profileId)
                .orElseThrow(() -> new ResourceNotFoundException(ERR_PROFILE_NOT_FOUND));
    }

    @Transactional
    public void regenerateQrForProfile(Long profileId) {

        List<QRCodeEntity> qrList =
                qrCodeRepository.findByProfile_Id(profileId);

        if (qrList.isEmpty()) {
            return;
        }

        for (QRCodeEntity qr : qrList) {

            EmergencyProfileEntity profile = qr.getProfile();

            String uuid = qr.getQrUuid();

            String sizeValue = qr.getQrSize();

            int size = QrSize.valueOf(sizeValue).getPixels();

            try {

                String qrText = buildQrText(profile, uuid);

                Map<EncodeHintType, Object> hints =
                        new EnumMap<>(EncodeHintType.class);

                hints.put(
                        EncodeHintType.ERROR_CORRECTION,
                        ErrorCorrectionLevel.H);

                hints.put(EncodeHintType.MARGIN, 1);

                BitMatrix matrix = new QRCodeWriter()
                        .encode(
                                qrText,
                                BarcodeFormat.QR_CODE,
                                size,
                                size,
                                hints);

                BufferedImage qrImage =
                        generateQrImage(matrix, size);

                BufferedImage profileImage =
                        getProfileImage(profile);

                overlayProfileImage(
                        qrImage,
                        profileImage,
                        size);

                String fileName = uuid + ".png";

                Path path = Paths.get(
                        QR_DIRECTORY,
                        fileName);

                ImageIO.write(
                        qrImage,
                        "PNG",
                        path.toFile());

            } catch (Exception e) {

                throw new QRCodeGenerationException(
                        "QR regeneration failed",
                        e);
            }
        }
    }

    public QRCodeEntity getQrByImageName(String fileName) {
        return qrCodeRepository.findByQrImageUrlContaining(fileName)
                .orElseThrow(() -> new ResourceNotFoundException(ERR_QR_NOT_FOUND));
    }
}
