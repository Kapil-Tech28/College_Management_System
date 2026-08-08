package com.campusconnect.auth.security; import io.jsonwebtoken.*; import io.jsonwebtoken.security.Keys; import java.nio.charset.StandardCharsets; import java.util.Date; import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Service; import com.campusconnect.auth.entity.User;
@Service public class JwtService {
    @Value("${app.jwt.secret}") String secret;
    @Value("${app.jwt.expiration-ms}") long exp;

    private javax.crypto.SecretKey key() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generate(User u) {
        return Jwts.builder()
                .subject(u.getUsername())
                .claim("userId", u.getId())
                .claim("role", u.getRole().getName())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + exp))
                .signWith(key())
                .compact();
    }
}
