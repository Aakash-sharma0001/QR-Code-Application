package com.example.demo.repository;

import java.util.List;
import java.time.LocalDate;

import com.example.demo.model.MedicalDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface MedicalDocumentRepository
        extends JpaRepository<MedicalDocument, Long>,
                JpaSpecificationExecutor<MedicalDocument> {

    List<MedicalDocument> findByDoctorNameContainingIgnoreCase(String doctorName);
    List<MedicalDocument> findByHospitalNameContainingIgnoreCase(String hospitalName);
    List<MedicalDocument> findByDocumentTypeContainingIgnoreCase(String documentType);
    List<MedicalDocument> findByDocumentDate(LocalDate documentDate);

}