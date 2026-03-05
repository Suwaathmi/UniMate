package com.unimatelk.service;

import com.unimatelk.dto.EventRequest;
import com.unimatelk.entity.Event;
import com.unimatelk.entity.EventRegistration;
import com.unimatelk.entity.User;
import com.unimatelk.entity.University;
import com.unimatelk.repository.EventRegistrationRepository;
import com.unimatelk.repository.EventRepository;
import com.unimatelk.repository.UserRepository;
import com.unimatelk.repository.UniversityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private EventRegistrationRepository eventRegistrationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UniversityRepository universityRepository;

    public List<Event> getAllEvents() {
        return eventRepository.findUpcomingEvents(LocalDateTime.now());
    }

    public List<Event> getEventsByUniversity(Long universityId) {
        return eventRepository.findUpcomingEventsByUniversity(universityId, LocalDateTime.now());
    }

    public List<Event> getEventsFromOtherUniversities(Long universityId) {
        return eventRepository.findUpcomingEventsFromOtherUniversities(universityId, LocalDateTime.now());
    }

    public List<Event> getEventsByType(Event.EventType eventType) {
        return eventRepository.findByEventType(eventType);
    }

    public Optional<Event> getEventById(Long eventId) {
        return eventRepository.findById(eventId);
    }

    public Event createEvent(EventRequest eventRequest, Long createdById) {
        User creator = userRepository.findById(createdById)
                .orElseThrow(() -> new RuntimeException("User not found"));

        University university = universityRepository.findById(eventRequest.getUniversityId())
                .orElseThrow(() -> new RuntimeException("University not found"));

        Event event = new Event();
        event.setTitle(eventRequest.getTitle());
        event.setDescription(eventRequest.getDescription());
        event.setEventType(eventRequest.getEventType());
        event.setEventDate(eventRequest.getEventDate());
        event.setLocation(eventRequest.getLocation());
        event.setMaxParticipants(eventRequest.getMaxParticipants());
        event.setUniversity(university);
        event.setCreatedBy(creator);

        return eventRepository.save(event);
    }

    public Event updateEvent(Long eventId, EventRequest eventRequest, Long userId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        // Check if user is the creator or admin
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!event.getCreatedBy().getId().equals(userId) && user.getRole() != User.Role.ADMIN) {
            throw new RuntimeException("You don't have permission to update this event");
        }

        event.setTitle(eventRequest.getTitle());
        event.setDescription(eventRequest.getDescription());
        event.setEventType(eventRequest.getEventType());
        event.setEventDate(eventRequest.getEventDate());
        event.setLocation(eventRequest.getLocation());
        event.setMaxParticipants(eventRequest.getMaxParticipants());

        return eventRepository.save(event);
    }

    public void deleteEvent(Long eventId, Long userId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!event.getCreatedBy().getId().equals(userId) && user.getRole() != User.Role.ADMIN) {
            throw new RuntimeException("You don't have permission to delete this event");
        }

        eventRepository.delete(event);
    }

    @Transactional
    public String registerForEvent(Long eventId, Long userId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if user is already registered
        if (eventRegistrationRepository.existsByUserIdAndEventId(userId, eventId)) {
            throw new RuntimeException("You are already registered for this event");
        }

        // Check if event is full
        if (event.isFull()) {
            throw new RuntimeException("Event is full");
        }

        // Check if event date has passed
        if (event.getEventDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Cannot register for past events");
        }

        // Create registration
        EventRegistration registration = new EventRegistration(user, event);
        eventRegistrationRepository.save(registration);

        // Update event participant count
        event.setCurrentParticipants(event.getCurrentParticipants() + 1);
        eventRepository.save(event);

        return "Successfully registered for the event";
    }

    @Transactional
    public String unregisterFromEvent(Long eventId, Long userId) {
        EventRegistration registration = eventRegistrationRepository.findByUserIdAndEventId(userId, eventId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        Event event = registration.getEvent();

        // Check if event date has passed
        if (event.getEventDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Cannot unregister from past events");
        }

        registration.setStatus(EventRegistration.Status.CANCELLED);
        eventRegistrationRepository.save(registration);

        // Update event participant count
        event.setCurrentParticipants(Math.max(0, event.getCurrentParticipants() - 1));
        eventRepository.save(event);

        return "Successfully unregistered from the event";
    }

    public List<EventRegistration> getUserRegistrations(Long userId) {
        return eventRegistrationRepository.findUserRegistrationsWithEvents(userId);
    }

    public List<EventRegistration> getEventRegistrations(Long eventId) {
        return eventRegistrationRepository.findEventRegistrationsWithUsers(eventId);
    }

    public boolean isUserRegistered(Long eventId, Long userId) {
        return eventRegistrationRepository.existsByUserIdAndEventId(userId, eventId);
    }

    public List<Event> searchEvents(String keyword) {
        return eventRepository.searchEventsByKeyword(keyword);
    }
}