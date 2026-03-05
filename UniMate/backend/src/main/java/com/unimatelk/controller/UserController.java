package com.unimatelk.controller;

import com.unimatelk.dto.ApiResponse;
import com.unimatelk.entity.University;
import com.unimatelk.entity.User;
import com.unimatelk.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getUserProfile(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            Optional<User> userProfile = userService.getUserById(user.getId());

            if (userProfile.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", userProfile.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("User not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve profile: " + e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateUserProfile(@RequestBody Map<String, String> updates,
                                                               Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            String firstName = updates.get("firstName");
            String lastName = updates.get("lastName");
            String studentId = updates.get("studentId");

            User updatedUser = userService.updateUserProfile(user.getId(), firstName, lastName, studentId);
            return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updatedUser));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Failed to update profile: " + e.getMessage()));
        }
    }
}

@RestController
@RequestMapping("/universities")
@CrossOrigin(origins = "*")
class UniversityController {

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<University>>> getAllUniversities() {
        try {
            List<University> universities = userService.getAllUniversities();
            return ResponseEntity.ok(ApiResponse.success("Universities retrieved successfully", universities));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve universities: " + e.getMessage()));
        }
    }

    @GetMapping("/{universityId}")
    public ResponseEntity<ApiResponse<University>> getUniversityById(@PathVariable Long universityId) {
        try {
            Optional<University> university = userService.getUniversityById(universityId);
            if (university.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("University retrieved successfully", university.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("University not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve university: " + e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<University>> createUniversity(@RequestBody Map<String, String> request) {
        try {
            String name = request.get("name");
            String location = request.get("location");

            University university = userService.createUniversity(name, location);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("University created successfully", university));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Failed to create university: " + e.getMessage()));
        }
    }
}