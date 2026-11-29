package com.example.demo.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.time.LocalDate;

import com.example.demo.repository.EmergencyProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.MedicalDocumentRequest;
import com.example.demo.dto.MedicalDocumentResponse;
import com.example.demo.model.MedicalDocument;
import com.example.demo.repository.MedicalDocumentRepository;
import com.example.demo.service.MedicalDocumentService;

@Service
public class MedicalDocumentServiceImpl implements MedicalDocumentService {

    @Autowired
    private MedicalDocumentRepository repository;

    @Autowired
    private EmergencyProfileRepository emergencyProfileRepository;

    @Override
    public MedicalDocumentResponse createDocument(MedicalDocumentRequest request) {

        MedicalDocument document = new MedicalDocument();
        
        document.setUserId(request.getUserId());
        document.setProfileId(request.getProfileId());
        document.setDocumentName(request.getDocumentName());
        document.setDocumentType(request.getDocumentType());
        document.setDoctorName(request.getDoctorName());
        document.setHospitalName(request.getHospitalName());
        document.setDocumentDate(request.getDocumentDate());
        document.setDescription(request.getDescription());

        document.setStatus("ACTIVE");
        document.setCreatedAt(LocalDateTime.now());
        document.setUpdatedAt(LocalDateTime.now());
        document.setFileUrl(request.getFileUrl());
        document.setFileSize(request.getFileSize());

        MedicalDocument savedDocument = repository.save(document);

        return mapToResponse(savedDocument);
    }

    @Override
    public List<MedicalDocumentResponse> getAllDocuments() {

        return repository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public MedicalDocumentResponse getDocumentById(Long id) {

        MedicalDocument document = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medical Document not found with id: " + id));

        return mapToResponse(document);
    }

    @Override
    public MedicalDocumentResponse updateDocument(Long id,
            MedicalDocumentRequest request) {

        MedicalDocument document = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medical Document not found with id: " + id));

        document.setProfileId(request.getProfileId());
        document.setDocumentName(request.getDocumentName());
        document.setDocumentType(request.getDocumentType());
        document.setDoctorName(request.getDoctorName());
        document.setHospitalName(request.getHospitalName());
        document.setDocumentDate(request.getDocumentDate());
        document.setDescription(request.getDescription());
        document.setUpdatedAt(LocalDateTime.now());

        MedicalDocument updatedDocument = repository.save(document);

        return mapToResponse(updatedDocument);
    }

    @Override
    public void deleteDocument(Long id) {

        MedicalDocument document = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medical Document not found with id: " + id));

        repository.delete(document);
    }
    @Override
    public List<MedicalDocumentResponse> searchDocuments(String doctorName) {

        List<MedicalDocument> documents =
                repository.findByDoctorNameContainingIgnoreCase(doctorName);

        return documents.stream()
                .map(this::mapToResponse)
                .toList();
    }


    private MedicalDocumentResponse mapToResponse(
            MedicalDocument document) {

        MedicalDocumentResponse response =
                new MedicalDocumentResponse();

        response.setId(document.getId());
        response.setProfileId(document.getProfileId());
        response.setDocumentName(document.getDocumentName());
        response.setDocumentType(document.getDocumentType());
        response.setDoctorName(document.getDoctorName());
        response.setHospitalName(document.getHospitalName());
        response.setDocumentDate(document.getDocumentDate());
        response.setDescription(document.getDescription());
        String fileName = document.getFileUrl();

        response.setFileUrl(
                "https://fredericka-unique-liquid-suzanna.ngrok-free.dev/api/medical-documents/view/"
                        + document.getFileUrl()
        );
        response.setFileSize(document.getFileSize());
        response.setStatus(document.getStatus());

        // Populate Profile and Relationship Details
        if (document.getProfileId() != null) {

            emergencyProfileRepository.findById(
                            document.getProfileId())
                    .ifPresent(profile -> {

                        response.setProfileName(
                                profile.getFullName());

                        if (profile.getRelationship() != null) {
                            response.setRelationshipName(
                                    profile.getRelationship()
                                            .getName());
                        }
                    });
        }

        return response;
    }


    @Override
    public List<MedicalDocumentResponse> searchByHospitalName(String hospitalName) {

        return repository.findByHospitalNameContainingIgnoreCase(hospitalName)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<MedicalDocumentResponse> searchByDocumentType(String documentType) {

        return repository.findByDocumentTypeContainingIgnoreCase(documentType)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<MedicalDocumentResponse> searchByDocumentDate(LocalDate documentDate) {

        return repository.findByDocumentDate(documentDate)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }
}