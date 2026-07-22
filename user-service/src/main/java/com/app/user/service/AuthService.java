package com.app.user.service;

import com.app.user.dto.AuthResponse;
import com.app.user.dto.LoginRequest;
import com.app.user.dto.RegisterRequest;
import com.app.user.model.Address;
import com.app.user.model.User;
import com.app.user.repository.UserRepository;
import com.app.user.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /** Returns empty when the email is already registered (→ 409). */
    public Optional<AuthResponse> register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return Optional.empty();
        }
        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        if (request.getAddress() != null) {
            Address address = new Address();
            address.setStreet(request.getAddress().getStreet());
            address.setCity(request.getAddress().getCity());
            address.setState(request.getAddress().getState());
            address.setCountry(request.getAddress().getCountry());
            address.setZipcode(request.getAddress().getZipcode());
            user.setAddress(address);
        }

        User saved = userRepository.save(user);
        return Optional.of(buildAuthResponse(saved));
    }

    /** Returns empty on unknown email or bad password (→ 401). */
    public Optional<AuthResponse> login(LoginRequest request) {
        return userRepository.findByEmail(request.getEmail())
                .filter(u -> u.getPassword() != null
                        && passwordEncoder.matches(request.getPassword(), u.getPassword()))
                .map(this::buildAuthResponse);
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, userService.toResponse(user));
    }
}
