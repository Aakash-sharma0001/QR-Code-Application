package com.example.demo.controller;

import java.util.List;
import java.time.LocalDate;
import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.demo.service.FileStorageService;

import com.example.demo.dto.MedicalDocumentRequest;
import com.example.demo.dto.MedicalDocumentResponse;
import com.example.demo.service.MedicalDocumentService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

@RestController
@RequestMapping("/api/medical-documents")
@CrossOrigin(origins = "*")
public class MedicalDocumentController {

    @Autowired
    private MedicalDocumentService medicalDocumentService;
    @Autowired
    private FileStorageService fileStorageService;

    /**
     * Create Medical Document
     */
    @PostMapping
    public ResponseEntity<MedicalDocumentResponse> createDocument(
            @RequestBody MedicalDocumentRequest request) {

        MedicalDocumentResponse response =
                medicalDocumentService.createDocument(request);

        return ResponseEntity.ok(response);
    }
    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> uploadFile(
            @RequestPart("file") MultipartFile file) {

        String fileName = fileStorageService.uploadFile(file);

        return ResponseEntity.ok(fileName);
    }

    /**
     * Get All Medical Documents
     */
    @GetMapping
    public ResponseEntity<List<MedicalDocumentResponse>> getAllDocuments() {

        List<MedicalDocumentResponse> response =
                medicalDocumentService.getAllDocuments();

        return ResponseEntity.ok(response);
    }

    /**
     * Get Medical Document By Id
     */
    @GetMapping("/download/{fileName}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable String fileName) {

        Resource resource = fileStorageService.downloadFile(fileName);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + fileName + "\"")
                .body(resource);
    }
    @GetMapping("/{id}")
    public ResponseEntity<MedicalDocumentResponse> getDocumentById(
            @PathVariable Long id) {

        MedicalDocumentResponse response =
                medicalDocumentService.getDocumentById(id);

        return ResponseEntity.ok(response);
    }

    /**
     * Update Medical Document
     */
    @PutMapping("/{id}")
    public ResponseEntity<MedicalDocumentResponse> updateDocument(
            @PathVariable Long id,
            @RequestBody MedicalDocumentRequest request) {

        MedicalDocumentResponse response =
                medicalDocumentService.updateDocument(id, request);

        return ResponseEntity.ok(response);
    }

    /**
     * Delete Medical Document
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDocument(
            @PathVariable Long id) {

        medicalDocumentService.deleteDocument(id);

        return ResponseEntity.ok("Medical Document deleted successfully");
    }
    @GetMapping("/search")
    public ResponseEntity<List<MedicalDocumentResponse>> searchDocuments(
            @RequestParam String doctorName) {

        return ResponseEntity.ok(
                medicalDocumentService.searchDocuments(doctorName));
    }
    @GetMapping("/search/type")
    public ResponseEntity<List<MedicalDocumentResponse>> searchByType(
            @RequestParam String documentType) {

        return ResponseEntity.ok(
                medicalDocumentService.searchByDocumentType(documentType));
    }
    @GetMapping("/search/hospital")
    public ResponseEntity<List<MedicalDocumentResponse>> searchByHospital(
            @RequestParam String hospitalName) {

        return ResponseEntity.ok(
                medicalDocumentService.searchByHospitalName(hospitalName));
    }
    @GetMapping("/search/date")
    public ResponseEntity<List<MedicalDocumentResponse>> searchByDate(
            @RequestParam LocalDate documentDate) {

        return ResponseEntity.ok(
                medicalDocumentService.searchByDocumentDate(documentDate));
    }
    @GetMapping("/view/{fileName}")
    public ResponseEntity<Resource> viewFile(
            @PathVariable String fileName) {

        Resource resource =
                fileStorageService.downloadFile(fileName);

        String contentType = "application/octet-stream";

        if (fileName.toLowerCase().endsWith(".pdf")) {
            contentType = "application/pdf";
        } else if (fileName.toLowerCase().endsWith(".jpg")
                || fileName.toLowerCase().endsWith(".jpeg")) {
            contentType = "image/jpeg";
        } else if (fileName.toLowerCase().endsWith(".png")) {
            contentType = "image/png";
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileName + "\"")
                .contentType(MediaType.parseMediaType(contentType))
                .body(resource);
    }
}