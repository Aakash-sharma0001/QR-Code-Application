package com.example.demo.service.impl;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.service.FileStorageService;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    @Value("${file.upload-dir}")
    private String uploadDir;
    @Override
    public Resource downloadFile(String fileName) {

        try {

            Path filePath = Paths.get(uploadDir)
                    .resolve(fileName)
                    .normalize();

            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists()) {
                return resource;
            }

            throw new RuntimeException("File not found: " + fileName);

        } catch (Exception e) {

            throw new RuntimeException(
                    "Could not download file: " + fileName, e);
        }
    }

    @Override
    public String uploadFile(MultipartFile file) {

        // File Type Validation
        String contentType = file.getContentType();

        if (!"application/pdf".equals(contentType)
                && !"image/jpeg".equals(contentType)
                && !"image/png".equals(contentType)) {

            throw new RuntimeException(
                    "Only PDF, JPG and PNG files are allowed");
        }

        // File Size Validation (5 MB)
        if (file.getSize() > 5 * 1024 * 1024) {

            throw new RuntimeException(
                    "File size should not exceed 5 MB");
        }

        try {

            String fileName =
                    UUID.randomUUID() + "_"
                    + file.getOriginalFilename();

            Path uploadPath = Paths.get(uploadDir);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Files.copy(
                    file.getInputStream(),
                    uploadPath.resolve(fileName),
                    StandardCopyOption.REPLACE_EXISTING);

            return fileName;

        } catch (IOException e) {

            throw new RuntimeException(
                    "File upload failed", e);
        }
    }
    
   }
