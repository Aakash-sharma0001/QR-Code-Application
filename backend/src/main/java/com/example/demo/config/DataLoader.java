package com.example.demo.config;

import com.example.demo.model.RelationshipEntity;
import com.example.demo.model.QRCodeTypeEntity;
import com.example.demo.repository.RelationshipRepository;
import com.example.demo.repository.QRCodeTypeRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataLoader implements CommandLineRunner {

    private final RelationshipRepository relationshipRepository;
    private final QRCodeTypeRepository qrCodeTypeRepository;

    // ✅ Constructor Injection (NO @Autowired needed)
    public DataLoader(RelationshipRepository relationshipRepository,
                      QRCodeTypeRepository qrCodeTypeRepository) {
        this.relationshipRepository = relationshipRepository;
        this.qrCodeTypeRepository = qrCodeTypeRepository;
    }

    @Override
    public void run(String... args) {

        if (relationshipRepository.count() == 0) {
            relationshipRepository.saveAll(List.of(
                    new RelationshipEntity("Self"),
                    new RelationshipEntity("Father"),
                    new RelationshipEntity("Mother"),
                    new RelationshipEntity("Wife"),
                    new RelationshipEntity("Child")
            ));
        }

        if (qrCodeTypeRepository.count() == 0) {
            qrCodeTypeRepository.saveAll(List.of(
                    new QRCodeTypeEntity("Wallet QR", "Small size QR for wallet"),
                    new QRCodeTypeEntity("Helmet QR", "Helmet sticker QR"),
                    new QRCodeTypeEntity("Sticker QR", "Mobile or surface sticker"),
                    new QRCodeTypeEntity("ID Card QR", "Used in ID cards")
            ));
        }
    }
}