package com.example.demo.service;

import java.util.List;
import java.time.LocalDate;
import com.example.demo.dto.MedicalDocumentRequest;
import com.example.demo.dto.MedicalDocumentResponse;

public interface MedicalDocumentService {

    MedicalDocumentResponse createDocument(MedicalDocumentRequest request);
    List<MedicalDocumentResponse> searchDocuments(String doctorName);

    List<MedicalDocumentResponse> getAllDocuments();
    List<MedicalDocumentResponse> searchByHospitalName(String hospitalName);

    List<MedicalDocumentResponse> searchByDocumentType(String documentType);

    List<MedicalDocumentResponse> searchByDocumentDate(LocalDate documentDate);

    MedicalDocumentResponse getDocumentById(Long id);

    MedicalDocumentResponse updateDocument(Long id, MedicalDocumentRequest request);

    void deleteDocument(Long id);
}