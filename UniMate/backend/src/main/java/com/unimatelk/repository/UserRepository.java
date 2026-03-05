package com.unimatelk.repository;

import com.unimatelk.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByStudentId(String studentId);

    List<User> findByUniversityId(Long universityId);

    List<User> findByRole(User.Role role);

    @Query("SELECT u FROM User u WHERE u.university.id = :universityId AND u.role = 'STUDENT'")
    List<User> findStudentsByUniversityId(@Param("universityId") Long universityId);

    @Query("SELECT COUNT(u) FROM User u WHERE u.university.id = :universityId")
    long countByUniversityId(@Param("universityId") Long universityId);
}