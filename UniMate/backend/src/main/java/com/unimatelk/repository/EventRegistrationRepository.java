package com.unimatelk.repository;

import com.unimatelk.entity.EventRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {

    Optional<EventRegistration> findByUserIdAndEventId(Long userId, Long eventId);

    List<EventRegistration> findByUserId(Long userId);

    List<EventRegistration> findByEventId(Long eventId);

    List<EventRegistration> findByUserIdAndStatus(Long userId, EventRegistration.Status status);

    List<EventRegistration> findByEventIdAndStatus(Long eventId, EventRegistration.Status status);

    boolean existsByUserIdAndEventId(Long userId, Long eventId);

    @Query("SELECT COUNT(er) FROM EventRegistration er WHERE er.event.id = :eventId AND er.status = 'REGISTERED'")
    long countRegisteredParticipants(@Param("eventId") Long eventId);

    @Query("SELECT er FROM EventRegistration er JOIN FETCH er.event e WHERE er.user.id = :userId AND er.status = 'REGISTERED' ORDER BY e.eventDate ASC")
    List<EventRegistration> findUserRegistrationsWithEvents(@Param("userId") Long userId);

    @Query("SELECT er FROM EventRegistration er JOIN FETCH er.user u WHERE er.event.id = :eventId AND er.status = 'REGISTERED'")
    List<EventRegistration> findEventRegistrationsWithUsers(@Param("eventId") Long eventId);
}