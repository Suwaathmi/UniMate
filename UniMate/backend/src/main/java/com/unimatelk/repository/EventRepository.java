package com.unimatelk.repository;

import com.unimatelk.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByUniversityId(Long universityId);

    List<Event> findByUniversityIdNot(Long universityId);

    List<Event> findByEventType(Event.EventType eventType);

    List<Event> findByUniversityIdAndEventType(Long universityId, Event.EventType eventType);

    @Query("SELECT e FROM Event e WHERE e.eventDate > :currentDate ORDER BY e.eventDate ASC")
    List<Event> findUpcomingEvents(@Param("currentDate") LocalDateTime currentDate);

    @Query("SELECT e FROM Event e WHERE e.university.id = :universityId AND e.eventDate > :currentDate ORDER BY e.eventDate ASC")
    List<Event> findUpcomingEventsByUniversity(@Param("universityId") Long universityId,
                                               @Param("currentDate") LocalDateTime currentDate);

    @Query("SELECT e FROM Event e WHERE e.university.id != :universityId AND e.eventDate > :currentDate ORDER BY e.eventDate ASC")
    List<Event> findUpcomingEventsFromOtherUniversities(@Param("universityId") Long universityId,
                                                        @Param("currentDate") LocalDateTime currentDate);

    @Query("SELECT e FROM Event e WHERE e.createdBy.id = :userId ORDER BY e.createdAt DESC")
    List<Event> findEventsByCreator(@Param("userId") Long userId);

    @Query("SELECT COUNT(e) FROM Event e WHERE e.university.id = :universityId")
    long countByUniversityId(@Param("universityId") Long universityId);

    @Query("SELECT e FROM Event e WHERE e.title LIKE %:keyword% OR e.description LIKE %:keyword%")
    List<Event> searchEventsByKeyword(@Param("keyword") String keyword);
}