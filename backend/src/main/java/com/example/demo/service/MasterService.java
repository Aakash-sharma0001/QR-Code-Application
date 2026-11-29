package com.example.demo.service;

import java.util.List;

import com.example.demo.model.RelationshipEntity;
import com.example.demo.model.QRCodeTypeEntity;

public interface MasterService {

    List<RelationshipEntity> getAllRelationships();

    List<QRCodeTypeEntity> getAllQrTypes();
}