package com.example.demo.service.impl;

import com.example.demo.model.RelationshipEntity;
import com.example.demo.util.ServiceLogUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Map;
import com.example.demo.model.QRCodeTypeEntity;
import com.example.demo.repository.RelationshipRepository;
import com.example.demo.repository.QRCodeTypeRepository;
import com.example.demo.service.MasterService;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MasterServiceImpl implements MasterService {
	private static final Logger log =
	        LoggerFactory.getLogger(MasterServiceImpl.class);

	private final ServiceLogUtil serviceLogUtil;

    private final RelationshipRepository relationshipRepository;
    private final QRCodeTypeRepository qrCodeTypeRepository;

    public MasterServiceImpl(
            RelationshipRepository relationshipRepository,
            QRCodeTypeRepository qrCodeTypeRepository,
            ServiceLogUtil serviceLogUtil) {

        this.relationshipRepository = relationshipRepository;
        this.qrCodeTypeRepository = qrCodeTypeRepository;
        this.serviceLogUtil = serviceLogUtil;
    }

    @Override
    public List<RelationshipEntity> getAllRelationships() {

        serviceLogUtil.info(
                log,
                "MasterService",
                "GET_RELATIONSHIPS",
                "STARTED",
                Map.of()
        );

        List<RelationshipEntity> relationships =
                relationshipRepository.findByStatus("ACTIVE");

        serviceLogUtil.info(
                log,
                "MasterService",
                "GET_RELATIONSHIPS",
                "SUCCESS",
                Map.of("count", relationships.size())
        );

        return relationships;
    }

    @Override
    public List<QRCodeTypeEntity> getAllQrTypes() {

        serviceLogUtil.info(
                log,
                "MasterService",
                "GET_QR_TYPES",
                "STARTED",
                Map.of()
        );

        List<QRCodeTypeEntity> qrTypes =
                qrCodeTypeRepository.findByStatus("ACTIVE");

        serviceLogUtil.info(
                log,
                "MasterService",
                "GET_QR_TYPES",
                "SUCCESS",
                Map.of("count", qrTypes.size())
        );

        return qrTypes;
    }
}