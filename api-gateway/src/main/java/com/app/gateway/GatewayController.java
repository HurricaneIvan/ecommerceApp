package com.app.gateway;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.net.URI;
import java.util.Enumeration;
import java.util.Set;

/**
 * Catch-all reverse proxy. Every {@code /api/**} request is forwarded verbatim
 * (method, path, query, headers, body) to the service that owns it, and the
 * downstream response — including its status code — is returned unchanged.
 */
@RestController
public class GatewayController {

    // Hop-by-hop / length headers that must not be blindly copied across the proxy.
    private static final Set<String> SKIP_REQUEST_HEADERS =
            Set.of("host", "content-length", "connection", "transfer-encoding");
    private static final Set<String> SKIP_RESPONSE_HEADERS =
            Set.of("content-length", "connection", "transfer-encoding");

    private final RestClient client;
    private final ServiceRoutes routes;

    public GatewayController(RestClient forwardingClient, ServiceRoutes routes) {
        this.client = forwardingClient;
        this.routes = routes;
    }

    @RequestMapping("/api/**")
    public ResponseEntity<byte[]> proxy(HttpServletRequest request) throws Exception {
        String path = request.getRequestURI();
        String base = routes.resolve(path);
        if (base == null) {
            return ResponseEntity.notFound().build();
        }

        String query = request.getQueryString();
        URI target = URI.create(base + path + (query != null ? "?" + query : ""));
        HttpMethod method = HttpMethod.valueOf(request.getMethod());
        byte[] body = StreamUtils.copyToByteArray(request.getInputStream());

        RestClient.RequestBodySpec spec = client.method(method)
                .uri(target)
                .headers(headers -> copyRequestHeaders(request, headers));
        if (body.length > 0) {
            spec.body(body);
        }

        return spec.exchange((req, res) -> {
            HttpHeaders responseHeaders = new HttpHeaders();
            res.getHeaders().forEach((name, values) -> {
                if (!SKIP_RESPONSE_HEADERS.contains(name.toLowerCase())) {
                    responseHeaders.put(name, values);
                }
            });
            byte[] responseBody = StreamUtils.copyToByteArray(res.getBody());
            return ResponseEntity.status(res.getStatusCode())
                    .headers(responseHeaders)
                    .body(responseBody);
        });
    }

    private void copyRequestHeaders(HttpServletRequest request, HttpHeaders headers) {
        Enumeration<String> names = request.getHeaderNames();
        while (names.hasMoreElements()) {
            String name = names.nextElement();
            if (SKIP_REQUEST_HEADERS.contains(name.toLowerCase())) {
                continue;
            }
            Enumeration<String> values = request.getHeaders(name);
            while (values.hasMoreElements()) {
                headers.add(name, values.nextElement());
            }
        }
    }
}
