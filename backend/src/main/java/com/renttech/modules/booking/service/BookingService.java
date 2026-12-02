package com.renttech.modules.booking.service;

import com.renttech.exception.*;
import com.renttech.modules.booking.dto.BookingRequest;
import com.renttech.modules.booking.dto.BookingResponse;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.mapper.BookingMapper;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.notification.entity.NotificationType;
import com.renttech.modules.notification.service.NotificationService;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.entity.AccountStatus;
import com.renttech.modules.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import com.renttech.modules.equipment.service.StorageService;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class BookingService {

    private static final Logger logger = LoggerFactory.getLogger(BookingService.class);

    private final BookingRepository bookingRepository;
    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;
    private final BookingMapper bookingMapper;
    private final NotificationService notificationService;
    private final StorageService storageService;
    private final com.renttech.modules.review.repository.ReviewRepository reviewRepository;

    public BookingService(BookingRepository bookingRepository, EquipmentRepository equipmentRepository,
                          UserRepository userRepository, BookingMapper bookingMapper,
                          NotificationService notificationService, StorageService storageService,
                          com.renttech.modules.review.repository.ReviewRepository reviewRepository) {
        this.bookingRepository = bookingRepository;
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
        this.bookingMapper = bookingMapper;
        this.notificationService = notificationService;
        this.storageService = storageService;
        this.reviewRepository = reviewRepository;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String renterEmail) {
        User renter = userRepository.findByEmail(renterEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Renter user not found with email: " + renterEmail));

        if (renter.getStatus() == AccountStatus.SUSPENDED) {
            throw new AccountSuspendedException("Suspended users cannot request bookings.");
        }

        if (!renter.isKycVerified()) {
            throw new UnauthorizedKYCAccessException("Identity verification is required before you can request a booking.");
        }

        Equipment equipment = equipmentRepository.findActiveByIdForUpdate(request.getEquipmentId())
                .orElseThrow(() -> new EquipmentNotFoundException("Equipment listing not found with ID: " + request.getEquipmentId()));

        if (equipment.getOwner().getStatus() == AccountStatus.SUSPENDED) {
            throw new AccountSuspendedException("Cannot book equipment belonging to a suspended owner.");
        }

        // Rule 2: Cannot book own equipment
        if (equipment.getOwner().getEmail().equals(renterEmail)) {
            throw new InvalidBookingException("You cannot book your own equipment listing");
        }

        // Rule 3: Only AVAILABLE equipment can be booked
        if (equipment.getAvailabilityStatus() != AvailabilityStatus.AVAILABLE) {
            throw new InvalidBookingException("This equipment listing is currently not available for booking");
        }

        LocalDate start = request.getStartDate();
        LocalDate end = request.getEndDate();

        // Rule 4: Valid date range (startDate < endDate)
        if (start == null || end == null) {
            throw new InvalidBookingException("Start date and end date are required");
        }
        if (!start.isBefore(end)) {
            throw new InvalidBookingException("Start date must be before end date");
        }

        // Rule 4: Future dates only
        if (start.isBefore(LocalDate.now())) {
            throw new InvalidBookingException("Booking dates must be in the future");
        }

        // Rule 5: Prevent overlapping accepted bookings
        List<Booking> overlapping = bookingRepository.findOverlappingAcceptedBookings(equipment.getId(), start, end);
        if (!overlapping.isEmpty()) {
            throw new BookingConflictException("The requested dates overlap with an already accepted booking for this equipment");
        }

        // Price calculation: days * dailyRentalPrice
        long days = ChronoUnit.DAYS.between(start, end);
        BigDecimal totalPrice = BigDecimal.valueOf(days).multiply(equipment.getDailyRentalPrice());

        Booking booking = Booking.builder()
                .equipment(equipment)
                .renter(renter)
                .owner(equipment.getOwner())
                .startDate(start)
                .endDate(end)
                .totalPrice(totalPrice)
                .bookingStatus(BookingStatus.PENDING)
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        // Notify Owner that booking is created
        notificationService.createNotification(
                booking.getOwner(),
                "New Booking Request Received",
                "You have received a new booking request for your equipment: " + equipment.getTitle() + " from renter: " + renter.getFullName(),
                NotificationType.BOOKING_CREATED
        );

        logger.info("Renter {} created booking ID {} for equipment ID {} (Total Price: {})", renterEmail, savedBooking.getId(), equipment.getId(), totalPrice);

        return bookingMapper.toResponse(savedBooking);
    }

    @Transactional
    public BookingResponse acceptBooking(Long id, String ownerEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Rule 6: Only equipment owner can accept
        if (!booking.getOwner().getEmail().equals(ownerEmail)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to accept this booking request");
        }

        if (booking.getOwner().getStatus() == AccountStatus.SUSPENDED) {
            throw new AccountSuspendedException("Suspended owners cannot manage booking requests.");
        }

        // Rule 8: Completed / terminated bookings cannot be modified
        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new InvalidBookingException("Only pending booking requests can be accepted");
        }

        // Rule 5: Prevent overlapping accepted bookings
        List<Booking> overlapping = bookingRepository.findOverlappingAcceptedBookings(
                booking.getEquipment().getId(), booking.getStartDate(), booking.getEndDate()
        );
        if (!overlapping.isEmpty()) {
            throw new BookingConflictException("Cannot accept this request because it overlaps with an already accepted booking");
        }

        booking.setBookingStatus(BookingStatus.ACCEPTED);
        Booking updatedBooking = bookingRepository.save(booking);

        // Notify Renter that booking is accepted
        notificationService.createNotification(
                booking.getRenter(),
                "Booking Request Accepted",
                "Your booking request for equipment: " + booking.getEquipment().getTitle() + " has been accepted by the owner.",
                NotificationType.BOOKING_ACCEPTED
        );

        logger.info("Owner {} accepted booking ID {} for equipment ID {}", ownerEmail, id, booking.getEquipment().getId());

        return bookingMapper.toResponse(updatedBooking);
    }

    @Transactional
    public BookingResponse rejectBooking(Long id, String ownerEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Rule 6: Only equipment owner can reject
        if (!booking.getOwner().getEmail().equals(ownerEmail)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to reject this booking request");
        }

        if (booking.getOwner().getStatus() == AccountStatus.SUSPENDED) {
            throw new AccountSuspendedException("Suspended owners cannot manage booking requests.");
        }

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new InvalidBookingException("Only pending booking requests can be rejected");
        }

        booking.setBookingStatus(BookingStatus.REJECTED);
        Booking updatedBooking = bookingRepository.save(booking);

        // Notify Renter that booking is rejected
        notificationService.createNotification(
                booking.getRenter(),
                "Booking Request Rejected",
                "Your booking request for equipment: " + booking.getEquipment().getTitle() + " has been rejected by the owner.",
                NotificationType.BOOKING_REJECTED
        );

        logger.info("Owner {} rejected booking ID {} for equipment ID {}", ownerEmail, id, booking.getEquipment().getId());

        return bookingMapper.toResponse(updatedBooking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String renterEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Rule 7: Only the renter can cancel a pending booking
        if (!booking.getRenter().getEmail().equals(renterEmail)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to cancel this booking request");
        }

        if (booking.getBookingStatus() != BookingStatus.PENDING) {
            throw new InvalidBookingException("Only pending booking requests can be cancelled");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        Booking updatedBooking = bookingRepository.save(booking);

        // Notify Owner that booking is cancelled by renter
        notificationService.createNotification(
                booking.getOwner(),
                "Booking Cancelled by Renter",
                "Renter " + booking.getRenter().getFullName() + " has cancelled their pending booking request for: " + booking.getEquipment().getTitle(),
                NotificationType.BOOKING_CANCELLED
        );

        return bookingMapper.toResponse(updatedBooking);
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String email) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Authorization: Only owner or renter can view details
        if (!booking.getOwner().getEmail().equals(email) && !booking.getRenter().getEmail().equals(email)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to view this booking request");
        }

        BookingResponse response = bookingMapper.toResponse(booking);
        Long callerId = booking.getOwner().getEmail().equals(email) ? booking.getOwner().getId() : booking.getRenter().getId();
        response.setHasReviewed(reviewRepository.findByBookingIdAndReviewerId(booking.getId(), callerId).isPresent());
        return response;
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String renterEmail) {
        return bookingRepository.findByRenterEmail(renterEmail).stream()
                .map(b -> {
                    BookingResponse resp = bookingMapper.toResponse(b);
                    resp.setHasReviewed(reviewRepository.findByBookingIdAndReviewerId(b.getId(), b.getRenter().getId()).isPresent());
                    return resp;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        return bookingRepository.findByOwnerEmail(ownerEmail).stream()
                .map(b -> {
                    BookingResponse resp = bookingMapper.toResponse(b);
                    resp.setHasReviewed(reviewRepository.findByBookingIdAndReviewerId(b.getId(), b.getOwner().getId()).isPresent());
                    return resp;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse completeBooking(Long id, String email) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Authorization: Only owner or renter can complete
        if (!booking.getOwner().getEmail().equals(email) && !booking.getRenter().getEmail().equals(email)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to complete this booking");
        }

        if (booking.getBookingStatus() != BookingStatus.CONFIRMED) {
            throw new InvalidBookingException("Only confirmed (paid) bookings can be marked as completed");
        }

        booking.setBookingStatus(BookingStatus.COMPLETED);
        
        // Also make sure we update the equipment status to AVAILABLE so it can be rented again!
        booking.getEquipment().setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        equipmentRepository.save(booking.getEquipment());

        Booking updatedBooking = bookingRepository.save(booking);
        return bookingMapper.toResponse(updatedBooking);
    }

    @Transactional
    public BookingResponse uploadCheckInPhoto(Long id, MultipartFile file, String email) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Authorization: Only owner or renter can upload
        if (!booking.getOwner().getEmail().equals(email) && !booking.getRenter().getEmail().equals(email)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to upload files for this booking");
        }

        // Must be CONFIRMED status to do handoff check-in
        if (booking.getBookingStatus() != BookingStatus.CONFIRMED && booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new InvalidBookingException("Check-in photo can only be uploaded for confirmed/paid bookings");
        }

        try {
            String subDirectory = "bookings/" + id + "/check-in";
            String uploadResult = storageService.storeFile(file, subDirectory);
            String filePath = uploadResult.contains(";") ? uploadResult.split(";", 2)[0] : uploadResult;
            
            booking.setCheckInPhotoPath(filePath);
            Booking saved = bookingRepository.save(booking);
            
            logger.info("Check-in photo uploaded for booking ID {} by user {}", id, email);
            return bookingMapper.toResponse(saved);
        } catch (IOException e) {
            throw new RuntimeException("Failed to save check-in photo: " + e.getMessage(), e);
        }
    }

    @Transactional
    public BookingResponse uploadCheckOutPhoto(Long id, MultipartFile file, String email) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking details not found with ID: " + id));

        // Authorization: Only owner or renter can upload
        if (!booking.getOwner().getEmail().equals(email) && !booking.getRenter().getEmail().equals(email)) {
            throw new UnauthorizedBookingAccessException("You do not have permission to upload files for this booking");
        }

        // Must be CONFIRMED status to do handoff check-out
        if (booking.getBookingStatus() != BookingStatus.CONFIRMED && booking.getBookingStatus() != BookingStatus.COMPLETED) {
            throw new InvalidBookingException("Check-out photo can only be uploaded for confirmed/paid bookings");
        }

        try {
            String subDirectory = "bookings/" + id + "/check-out";
            String uploadResult = storageService.storeFile(file, subDirectory);
            String filePath = uploadResult.contains(";") ? uploadResult.split(";", 2)[0] : uploadResult;
            
            booking.setCheckOutPhotoPath(filePath);
            Booking saved = bookingRepository.save(booking);
            
            logger.info("Check-out photo uploaded for booking ID {} by user {}", id, email);
            return bookingMapper.toResponse(saved);
        } catch (IOException e) {
            throw new RuntimeException("Failed to save check-out photo: " + e.getMessage(), e);
        }
    }
}
