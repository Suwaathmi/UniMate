package com.unimatelk.service;

import com.unimatelk.entity.University;
import com.unimatelk.entity.User;
import com.unimatelk.repository.UniversityRepository;
import com.unimatelk.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UniversityRepository universityRepository;

    public List<University> getAllUniversities() {
        return universityRepository.findAll();
    }

    public Optional<University> getUniversityById(Long universityId) {
        return universityRepository.findById(universityId);
    }

    public Optional<User> getUserById(Long userId) {
        return userRepository.findById(userId);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public List<User> getUsersByUniversity(Long universityId) {
        return userRepository.findStudentsByUniversityId(universityId);
    }

    public long getUserCountByUniversity(Long universityId) {
        return userRepository.countByUniversityId(universityId);
    }

    public User updateUserProfile(Long userId, String firstName, String lastName, String studentId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if student ID is being changed and if it already exists
        if (!user.getStudentId().equals(studentId) && userRepository.existsByStudentId(studentId)) {
            throw new RuntimeException("Student ID already exists");
        }

        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setStudentId(studentId);

        return userRepository.save(user);
    }

    public University createUniversity(String name, String location) {
        if (universityRepository.existsByName(name)) {
            throw new RuntimeException("University name already exists");
        }

        University university = new University(name, location);
        return universityRepository.save(university);
    }
}