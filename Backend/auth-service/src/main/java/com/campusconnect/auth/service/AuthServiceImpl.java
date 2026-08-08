package com.campusconnect.auth.service;

import com.campusconnect.auth.dto.CreateUserRequest;
import com.campusconnect.auth.dto.LoginRequest;
import com.campusconnect.auth.dto.LoginResponse;
import com.campusconnect.auth.dto.UserResponse;
import com.campusconnect.auth.entity.Role;
import com.campusconnect.auth.entity.User;
import com.campusconnect.auth.repository.RoleRepository;
import com.campusconnect.auth.repository.UserRepository;
import com.campusconnect.auth.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {
    private final AuthenticationManager manager;
    private final UserRepository users;
    private final RoleRepository roles;
    private final JwtService jwt;
    private final PasswordEncoder encoder;

    public AuthServiceImpl(AuthenticationManager manager, UserRepository users, RoleRepository roles,
                           JwtService jwt, PasswordEncoder encoder) {
        this.manager = manager;
        this.users = users;
        this.roles = roles;
        this.jwt = jwt;
        this.encoder = encoder;
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        manager.authenticate(new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        User user = users.findByUsername(request.username()).orElseThrow();
        return new LoginResponse(jwt.generate(user), user.getId(), user.getUsername(), user.getEmail(), user.getRole().getName());
    }

    @Override
    public UserResponse createUser(CreateUserRequest request) {
        if (users.existsByUsername(request.username())) {
            throw new IllegalArgumentException("Username is already in use");
        }
        if (users.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already in use");
        }

        Role role = roles.findByName("ROLE_" + request.role())
                .orElseThrow(() -> new IllegalArgumentException("Role does not exist"));
        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setPassword(encoder.encode(request.password()));
        user.setRole(role);
        user = users.save(user);
        return toResponse(user);
    }

    @Override
    public List<UserResponse> listUsers() {
        return users.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteUser(Long id) {
        if (!users.existsById(id)) throw new IllegalArgumentException("User not found");
        users.deleteById(id);
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole().getName(), user.getFirstName(), user.getLastName());
    }
}
