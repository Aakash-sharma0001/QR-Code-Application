package com.example.demo.controller;

import com.example.demo.model.EmergencyProfileEntity;
import com.example.demo.service.QRCodeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProfileController {

    private static final String PROFILE_NOT_FOUND =
            "<html><body><h2>Profile not found</h2></body></html>";

    private static final String NOT_AVAILABLE = "N/A";

    private static final String PARAGRAPH_BOLD_START = "<p><b>";

    private static final String HTML_START =
            "<html><head>" +
            "<meta name='viewport' content='width=device-width, initial-scale=1'>" +
            "</head>" +
            "<body style='font-family:Arial; text-align:center; padding:20px; background:#f5f5f5;'>";

    private static final String HTML_END = "</body></html>";

    private static final String CARD_START =
            "<div style='max-width:500px; margin:auto; background:white; padding:20px; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,0.1);'>";

    private static final String CARD_END = "</div>";

    private static final String LINK_PREFIX = "<a href='tel:";
    private static final String LINK_STYLE =
            "' style='text-decoration:none; font-size:18px; color:";
    private static final String LINK_END = "</a></p>";

    private final QRCodeService qrCodeService;

    public ProfileController(QRCodeService qrCodeService) {
        this.qrCodeService = qrCodeService;
    }

    // =====================================
    // 🌐 PUBLIC PROFILE PAGE
    // =====================================

    @GetMapping(value = "/profile/{uuid}", produces = "text/html")
    public String getProfileView(@PathVariable String uuid) {

        EmergencyProfileEntity profile =
                qrCodeService.getProfileByQrUuid(uuid);

        if (profile == null) {
            return PROFILE_NOT_FOUND;
        }

        String image = getProfileImage(profile);

        StringBuilder html = new StringBuilder();

        html.append(HTML_START)
                .append(CARD_START)
                .append("<h2 style='color:#0a66c2;'>Emergency Profile</h2>");

        // =====================================
        // 🖼️ Profile Image
        // =====================================

        if (isNotEmpty(image)) {
            html.append("<img src='")
                    .append(image)
                    .append("' width='120' height='120' ")
                    .append("style='border-radius:50%; object-fit:cover; border:4px solid #0a66c2;'/>")
                    .append("<br><br>");
        }

        // =====================================
        // 📄 Profile Details
        // =====================================

        appendDetail(html, "Name", profile.getFullName());
        appendDetail(html, "City", profile.getAddress());
        appendDetail(html, "Blood Group", profile.getBloodGroup());

        // =====================================
        // ☎️ Contacts
        // =====================================

        appendPhone(html,
                "Primary Contact",
                profile.getPrimaryContact(),
                "green",
                "Call");

        appendEmergencyContact(
                html,
                "Emergency Contact 1",
                profile.getEmergencyContactName1(),
                profile.getEmergencyContactPhone1(),
                "blue");

        appendEmergencyContact(
                html,
                "Emergency Contact 2",
                profile.getEmergencyContactName2(),
                profile.getEmergencyContactPhone2(),
                "purple");

        appendEmergencyContact(
                html,
                "Emergency Contact 3",
                profile.getEmergencyContactName3(),
                profile.getEmergencyContactPhone3(),
                "orange");

        // =====================================
        // 🩺 Medical Details
        // =====================================

        appendDetail(html, "Allergies", profile.getAllergies());
        appendDetail(html, "Medical Conditions", profile.getMedicalConditions());

        // =====================================
        // 👨‍⚕️ Doctor Contact
        // =====================================

        appendPhone(
                html,
                "Doctor Contact",
                profile.getDoctorContact(),
                "red",
                "Doctor");

        html.append(CARD_END)
                .append(HTML_END);

        return html.toString();
    }

    // =====================================
    // 🖼️ Profile Image Resolver
    // =====================================

    private String getProfileImage(EmergencyProfileEntity profile) {

        if (isNotEmpty(profile.getProfileImageUrl())) {
            return profile.getProfileImageUrl();
        }

        if (profile.getUser() != null &&
                isNotEmpty(profile.getUser().getProfileImageUrl())) {

            return profile.getUser().getProfileImageUrl();
        }

        return null;
    }

    // =====================================
    // 📄 Common Detail Renderer
    // =====================================

    private void appendDetail(
            StringBuilder html,
            String label,
            String value) {

        html.append(PARAGRAPH_BOLD_START)
                .append(label)
                .append(":</b> ")
                .append(safe(value))
                .append("</p>");
    }

    // =====================================
    // ☎️ Phone Renderer
    // =====================================

    private void appendPhone(
            StringBuilder html,
            String label,
            String phone,
            String color,
            String actionText) {

        if (!isNotEmpty(phone)) {
            return;
        }

        html.append(PARAGRAPH_BOLD_START)
                .append(label)
                .append(":</b><br>")
                .append(LINK_PREFIX)
                .append(safe(phone))
                .append(LINK_STYLE)
                .append(color)
                .append(";'>")
                .append(actionText)
                .append(": ")
                .append(safe(phone))
                .append(LINK_END);
    }

    // =====================================
    // 🚨 Emergency Contact Renderer
    // =====================================

    private void appendEmergencyContact(
            StringBuilder html,
            String label,
            String name,
            String phone,
            String color) {

        if (!isNotEmpty(phone)) {
            return;
        }

        html.append(PARAGRAPH_BOLD_START)
                .append(label)
                .append(":</b><br>");

        if (isNotEmpty(name)) {
            html.append("<b>")
                    .append(name)
                    .append("</b><br>");
        }

        html.append(LINK_PREFIX)
                .append(safe(phone))
                .append(LINK_STYLE)
                .append(color)
                .append(";'>")
                .append("Call: ")
                .append(safe(phone))
                .append(LINK_END);
    }

    // =====================================
    // 🔒 Null Safety
    // =====================================

    private String safe(String value) {
        return isNotEmpty(value)
                ? value
                : NOT_AVAILABLE;
    }

    private boolean isNotEmpty(String value) {
        return value != null && !value.isEmpty();
    }
}