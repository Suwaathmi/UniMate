


package com.unimatelk.controller;

import com.unimatelk.dto.ApiResponse;
import com.unimatelk.dto.EventRequest;
import com.unimatelk.entity.Event;
import com.unimatelk.entity.EventRegistration;
import com.unimatelk.entity.User;
import com.unimatelk.service.EventService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/events")
@CrossOrigin(origins = "*")
public class EventController {

    @Autowired
    private EventService eventService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Event>>> getAllEvents() {
        try {
            List<Event> events = eventService.getAllEvents();
            return ResponseEntity.ok(ApiResponse.success("Events retrieved successfully", events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve events: " + e.getMessage()));
        }
    }

    @GetMapping("/same-university")
    public ResponseEntity<ApiResponse<List<Event>>> getSameUniversityEvents(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            List<Event> events = eventService.getEventsByUniversity(user.getUniversity().getId());
            return ResponseEntity.ok(ApiResponse.success("Same university events retrieved successfully", events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve events: " + e.getMessage()));
        }
    }

    @GetMapping("/other-universities")
    public ResponseEntity<ApiResponse<List<Event>>> getOtherUniversityEvents(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            List<Event> events = eventService.getEventsFromOtherUniversities(user.getUniversity().getId());
            return ResponseEntity.ok(ApiResponse.success("Other university events retrieved successfully", events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve events: " + e.getMessage()));
        }
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<ApiResponse<Event>> getEventById(@PathVariable Long eventId) {
        try {
            Optional<Event> event = eventService.getEventById(eventId);
            if (event.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("Event retrieved successfully", event.get()));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Event not found"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve event: " + e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Event>> createEvent(@Valid @RequestBody EventRequest eventRequest,
                                                          Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();

            // Check if user is admin
            if (user.getRole() != User.Role.ADMIN) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Only administrators can create events"));
            }

            Event event = eventService.createEvent(eventRequest, user.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Event created successfully", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Failed to create event: " + e.getMessage()));
        }
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<ApiResponse<Event>> updateEvent(@PathVariable Long eventId,
                                                          @Valid @RequestBody EventRequest eventRequest,
                                                          Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            Event event = eventService.updateEvent(eventId, eventRequest, user.getId());
            return ResponseEntity.ok(ApiResponse.success("Event updated successfully", event));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Failed to update event: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<ApiResponse<String>> deleteEvent(@PathVariable Long eventId,
                                                           Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            eventService.deleteEvent(eventId, user.getId());
            return ResponseEntity.ok(ApiResponse.success("Event deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Failed to delete event: " + e.getMessage()));
        }
    }

    @PostMapping("/{eventId}/register")
    public ResponseEntity<ApiResponse<String>> registerForEvent(@PathVariable Long eventId,
                                                                Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            String result = eventService.registerForEvent(eventId, user.getId());
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Registration failed: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{eventId}/register")
    public ResponseEntity<ApiResponse<String>> unregisterFromEvent(@PathVariable Long eventId,
                                                                   Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            String result = eventService.unregisterFromEvent(eventId, user.getId());
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Unregistration failed: " + e.getMessage()));
        }
    }

    @GetMapping("/my-registrations")
    public ResponseEntity<ApiResponse<List<EventRegistration>>> getMyRegistrations(Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            List<EventRegistration> registrations = eventService.getUserRegistrations(user.getId());
            return ResponseEntity.ok(ApiResponse.success("Your registrations retrieved successfully", registrations));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve registrations: " + e.getMessage()));
        }
    }

    @GetMapping("/{eventId}/registrations")
    public ResponseEntity<ApiResponse<List<EventRegistration>>> getEventRegistrations(@PathVariable Long eventId,
                                                                                      Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();

            // Only admin can view event registrations
            if (user.getRole() != User.Role.ADMIN) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Only administrators can view event registrations"));
            }

            List<EventRegistration> registrations = eventService.getEventRegistrations(eventId);
            return ResponseEntity.ok(ApiResponse.success("Event registrations retrieved successfully", registrations));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve registrations: " + e.getMessage()));
        }
    }

    @GetMapping("/{eventId}/is-registered")
    public ResponseEntity<ApiResponse<Boolean>> isUserRegistered(@PathVariable Long eventId,
                                                                 Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            boolean isRegistered = eventService.isUserRegistered(eventId, user.getId());
            return ResponseEntity.ok(ApiResponse.success("Registration status retrieved", isRegistered));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to check registration status: " + e.getMessage()));
        }
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Event>>> searchEvents(@RequestParam String keyword) {
        try {
            List<Event> events = eventService.searchEvents(keyword);
            return ResponseEntity.ok(ApiResponse.success("Search results retrieved successfully", events));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Search failed: " + e.getMessage()));
        }
    }
}