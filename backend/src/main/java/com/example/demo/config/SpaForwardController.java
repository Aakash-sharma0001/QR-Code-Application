package com.example.demo.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Forward browser-side routes to the Vite application entry point.
 * API requests remain handled by their existing controllers.
 */
@Controller
public class SpaForwardController {

    @GetMapping(value = {"/", "/{path:[^\.]+}", "/**/{path:[^\.]+}"})
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}
