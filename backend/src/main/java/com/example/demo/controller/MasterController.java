package com.example.demo.controller;

import com.example.demo.model.RelationshipEntity;
import com.example.demo.model.QRCodeTypeEntity;
import com.example.demo.service.MasterService;
import com.example.demo.util.ControllerLogUtil;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/master")
public class MasterController {

    private static final Logger log =
            LoggerFactory.getLogger(MasterController.class);

    private static final String CONTROLLER = "MasterController";
    private static final String REQUEST_RECEIVED = "REQUEST_RECEIVED";

    private final MasterService masterService;
    private final ControllerLogUtil controllerLogUtil;

    public MasterController(
            MasterService masterService,
            ControllerLogUtil controllerLogUtil) {

        this.masterService = masterService;
        this.controllerLogUtil = controllerLogUtil;
    }

    @GetMapping("/relationships")
    public List<RelationshipEntity> getRelationships() {

        controllerLogUtil.info(
                log,
                CONTROLLER,
                "SYSTEM",
                "GET_RELATIONSHIPS",
                REQUEST_RECEIVED,
                Map.of()
        );

        return masterService.getAllRelationships();
    }

    @GetMapping("/qr-types")
    public List<QRCodeTypeEntity> getQrTypes() {

        controllerLogUtil.info(
                log,
                CONTROLLER,
                "SYSTEM",
                "GET_QR_TYPES",
                REQUEST_RECEIVED,
                Map.of()
        );

        return masterService.getAllQrTypes();
    }
}