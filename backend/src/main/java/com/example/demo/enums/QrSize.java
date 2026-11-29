package com.example.demo.enums; // adjust based on your project

public enum QrSize {

    SMALL(4.0, 470),
    MEDIUM(5.5, 650),
    LARGE(7.0, 830);

    private final double cm;
    private final int pixels;

    QrSize(double cm, int pixels) {
        this.cm = cm;
        this.pixels = pixels;
    }

    public double getCm() {
        return cm;
    }

    public int getPixels() {
        return pixels;
    }
}