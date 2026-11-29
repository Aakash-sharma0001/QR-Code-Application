package com.example.demo.dto;

import java.time.LocalDateTime;

public class ProfileDropdown {


private Long id;
private String name;
private String status;

private LocalDateTime createdAt;
private LocalDateTime updatedAt;

// ✅ Constructor
public ProfileDropdown(
        Long id,
        String name,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    this.id = id;
    this.name = name;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
}

// ================= GETTERS =================

public Long getId() {
    return id;
}

public String getName() {
    return name;
}

public String getStatus() {
    return status;
}

public LocalDateTime getCreatedAt() {
    return createdAt;
}

public LocalDateTime getUpdatedAt() {
    return updatedAt;
}


}
