package com.campusconnect.notice.service;

import com.campusconnect.notice.dto.NoticeRequest;
import com.campusconnect.notice.entity.Notice;
import com.campusconnect.notice.mapper.NoticeMapper;
import com.campusconnect.notice.repository.NoticeRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class NoticeServiceImpl implements NoticeService {
    private final NoticeRepository repository;
    private final NoticeMapper mapper;

    public NoticeServiceImpl(NoticeRepository repository, NoticeMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override public Notice create(NoticeRequest request) { return repository.save(mapper.toEntity(request)); }

    @Override
    public List<Notice> all(String role) {
        if ("ROLE_ADMIN".equals(role)) return repository.findAll();
        String audience = "ROLE_FACULTY".equals(role) ? "FACULTY" : "STUDENT";
        return repository.findByTargetAudienceIn(List.of("ALL", audience));
    }
}
