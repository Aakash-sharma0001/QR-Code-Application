package com.example.demo.util;

import com.example.demo.config.AppProperties;
import org.slf4j.Logger;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.stream.Collectors;

@Component
public class ControllerLogUtil {

    private final AppProperties appProperties;

    public ControllerLogUtil(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    private String buildMetadata(Map<String, Object> metadata) {

        if (metadata == null || metadata.isEmpty()) {
            return "";
        }

        return metadata.entrySet()
                .stream()
                .map(entry -> entry.getKey() + "=" + entry.getValue())
                .collect(Collectors.joining(" "));
    }

    private String baseFormat() {
        return "appid={} | controller={} | user={} | action={} | result={} | metadata={}";
    }

    public void info(Logger log,
                     String controller,
                     String user,
                     String action,
                     String result,
                     Map<String, Object> metadata) {

        if (log.isInfoEnabled()) {
            log.info(baseFormat(),
                    appProperties.getAppId(),
                    controller,
                    user,
                    action,
                    result,
                    buildMetadata(metadata));
        }
    }

    public void warn(Logger log,
                     String controller,
                     String user,
                     String action,
                     String result,
                     Map<String, Object> metadata) {

        if (log.isWarnEnabled()) {
            log.warn(baseFormat(),
                    appProperties.getAppId(),
                    controller,
                    user,
                    action,
                    result,
                    buildMetadata(metadata));
        }
    }

    public void debug(Logger log,
                      String controller,
                      String user,
                      String action,
                      String result,
                      Map<String, Object> metadata) {

        if (log.isDebugEnabled()) {
            log.debug(baseFormat(),
                    appProperties.getAppId(),
                    controller,
                    user,
                    action,
                    result,
                    buildMetadata(metadata));
        }
    }

    public void error(Logger log,
                      String controller,
                      String user,
                      String action,
                      String result,
                      Map<String, Object> metadata,
                      Exception ex) {

        if (log.isErrorEnabled()) {
            log.error(baseFormat() + " | error={}",
                    appProperties.getAppId(),
                    controller,
                    user,
                    action,
                    result,
                    buildMetadata(metadata),
                    ex.getMessage(),
                    ex);
        }
    }
}