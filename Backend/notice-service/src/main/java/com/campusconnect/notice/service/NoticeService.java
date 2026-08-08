package com.campusconnect.notice.service;

import com.campusconnect.notice.dto.NoticeRequest;
import com.campusconnect.notice.entity.Notice;
import java.util.List;

public interface NoticeService {
    Notice create(NoticeRequest request);
    List<Notice> all(String role);
}
