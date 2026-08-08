package com.campusconnect.notice.repository;

import com.campusconnect.notice.entity.Notice;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoticeRepository extends JpaRepository<Notice, Long> {
    List<Notice> findByTargetAudienceIn(List<String> targetAudiences);
}
