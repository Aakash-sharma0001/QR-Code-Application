package com.example.demo.dto;

public class DashboardResponse {

    private long totalDownloads;
    private long totalQRCodes;
    private long activeQRCodes;
    

    // Constructor
    public DashboardResponse(long totalDownloads, long totalQRCodes,
                             long activeQRCodes) {
        this.totalDownloads = totalDownloads;
        this.totalQRCodes = totalQRCodes;
        this.activeQRCodes = activeQRCodes;
        
    }

    // Getters
    public long getTotalDownloads() { return totalDownloads; }
    public long getTotalQRCodes() { return totalQRCodes; }
    public long getActiveQRCodes() { return activeQRCodes; }
}