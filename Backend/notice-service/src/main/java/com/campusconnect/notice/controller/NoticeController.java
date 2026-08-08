package com.campusconnect.notice.controller;

import com.campusconnect.notice.dto.NoticeRequest;
import com.campusconnect.notice.entity.Notice;
import com.campusconnect.notice.service.NoticeService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/notices")
public class NoticeController {
    private final NoticeService service;

    public NoticeController(NoticeService service) { this.service = service; }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public Notice create(@Valid @RequestBody NoticeRequest request, Authentication authentication) {
        Long userId = userId(authentication);
        return service.create(new NoticeRequest(request.title(), request.content(), request.targetAudience(), userId));
    }

    @GetMapping
    public List<Notice> all(Authentication authentication) {
        Object role = authentication.getAuthorities().stream().findFirst().map(Object::toString).orElse("ROLE_STUDENT");
        return service.all(role.toString());
    }

    private static Long userId(Authentication authentication) {
        Object details = authentication.getDetails();
        if (details instanceof Number number) return number.longValue();
        throw new IllegalStateException("Authenticated user identity is missing");
    }
}
