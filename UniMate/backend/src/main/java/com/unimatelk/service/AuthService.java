

package com.unimatelk.service;

import com.unimatelk.dto.LoginRequest;
import com.unimatelk.dto.RegisterRequest;
import com.unimatelk.entity.User;
import com.unimatelk.entity.University;
import com.unimatelk.repository.UserRepository;
import com.unimatelk.repository.UniversityRepository;
import com.unimatelk.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UniversityRepository universityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + username));
    }

    public Map<String, Object> login(LoginRequest loginRequest) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new RuntimeException("Invalid email or password");
        }

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("universityId", user.getUniversity().getId());
        claims.put("role", user.getRole().name());

        String token = jwtUtil.generateToken(claims, user);

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", getUserInfo(user));

        return response;
    }

    public User register(RegisterRequest registerRequest) {
        // Check if email already exists
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        // Check if student ID already exists
        if (userRepository.existsByStudentId(registerRequest.getStudentId())) {
            throw new RuntimeException("Student ID already exists");
        }

        // Find university
        University university = universityRepository.findById(registerRequest.getUniversityId())
                .orElseThrow(() -> new RuntimeException("University not found"));

        // Create new user
        User user = new User();
        user.setFirstName(registerRequest.getFirstName());
        user.setLastName(registerRequest.getLastName());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setStudentId(registerRequest.getStudentId());
        user.setUniversity(university);
        user.setRole(User.Role.STUDENT);

        return userRepository.save(user);
    }

    private Map<String, Object> getUserInfo(User user) {
        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("firstName", user.getFirstName());
        userInfo.put("lastName", user.getLastName());
        userInfo.put("email", user.getEmail());
        userInfo.put("studentId", user.getStudentId());
        userInfo.put("role", user.getRole().name());

        Map<String, Object> universityInfo = new HashMap<>();
        universityInfo.put("id", user.getUniversity().getId());
        universityInfo.put("name", user.getUniversity().getName());
        universityInfo.put("location", user.getUniversity().getLocation());
        userInfo.put("university", universityInfo);

        return userInfo;
    }
}