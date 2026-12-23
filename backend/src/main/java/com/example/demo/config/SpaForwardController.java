package com.example.demo.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forward client-side browser routes to the Vite application entry point.
 * More specific API and static-resource mappings continue to handle their own requests.
 */
@Controller
public class SpaForwardController {

    @GetMapping({"/", "/{*path}"})
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
