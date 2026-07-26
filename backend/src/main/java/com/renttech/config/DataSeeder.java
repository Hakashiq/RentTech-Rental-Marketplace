package com.renttech.config;

import com.renttech.modules.user.entity.Role;
import com.renttech.modules.user.entity.User;
import com.renttech.modules.user.entity.AccountStatus;
import com.renttech.modules.user.repository.RoleRepository;
import com.renttech.modules.user.repository.UserRepository;
import com.renttech.modules.equipment.entity.Equipment;
import com.renttech.modules.equipment.entity.AvailabilityStatus;
import com.renttech.modules.equipment.entity.EquipmentImage;
import com.renttech.modules.equipment.repository.EquipmentRepository;
import com.renttech.modules.equipment.repository.EquipmentImageRepository;
import com.renttech.modules.booking.entity.Booking;
import com.renttech.modules.booking.entity.BookingStatus;
import com.renttech.modules.booking.repository.BookingRepository;
import com.renttech.modules.review.entity.Review;
import com.renttech.modules.review.repository.ReviewRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import com.renttech.modules.equipment.service.StorageService;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EquipmentRepository equipmentRepository;
    private final EquipmentImageRepository equipmentImageRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final StorageService storageService;

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(DataSeeder.class);

    public DataSeeder(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder,
                      EquipmentRepository equipmentRepository, EquipmentImageRepository equipmentImageRepository,
                      BookingRepository bookingRepository, ReviewRepository reviewRepository,
                      StorageService storageService) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.equipmentRepository = equipmentRepository;
        this.equipmentImageRepository = equipmentImageRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.storageService = storageService;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed default roles if they don't exist
        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_USER").build()));

        Role adminRole = roleRepository.findByName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_ADMIN").build()));

        String adminEmail = System.getenv("ADMIN_EMAIL");
        if (adminEmail == null || adminEmail.trim().isEmpty()) {
            adminEmail = "admin@renttech.com";
        }
        String adminPassword = System.getenv("ADMIN_PASSWORD");
        if (adminPassword == null || adminPassword.trim().isEmpty()) {
            adminPassword = "Admin@123";
        }

        // Seed a default admin user for role-based verification if not present
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .fullName("Default Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(adminRole)
                    .kycVerified(true)
                    .build();
            userRepository.save(admin);
            logger.info("Auto-seeded admin account: {}", adminEmail);
        }

        // Seed a default regular user for verification if not present
        if (!userRepository.existsByEmail("user@renttech.com")) {
            User user = User.builder()
                    .fullName("Default User")
                    .email("user@renttech.com")
                    .password(passwordEncoder.encode("user123"))
                    .role(userRole)
                    .kycVerified(true)
                    .build();
            userRepository.save(user);
        }

        // Make sure existing seeded records are KYC verified
        final String finalAdminEmail = adminEmail;
        userRepository.findByEmail(finalAdminEmail).ifPresent(u -> {
            if (!u.isKycVerified()) {
                u.setKycVerified(true);
                userRepository.save(u);
            }
        });
        userRepository.findByEmail("user@renttech.com").ifPresent(u -> {
            if (!u.isKycVerified()) {
                u.setKycVerified(true);
                userRepository.save(u);
            }
        });

        // Seed 5 individual users with names and details if they do not exist
        if (!userRepository.existsByEmail("rajesh@demo.com")) {
            User rajesh = seedUser("Rajesh Kumar", "rajesh@demo.com", userRole);
            User priya = seedUser("Priya Sharma", "priya@demo.com", userRole);
            User vikram = seedUser("Vikram Singh", "vikram@demo.com", userRole);
            User ananya = seedUser("Ananya Rao", "ananya@demo.com", userRole);
            User karthik = seedUser("Karthik Balan", "karthik@demo.com", userRole);

            // Seed 5 products (equipments) with photos and reviews
            Equipment eq1 = seedEquipment("Sony FX3 Cinema Camera", "Professional cinema line camera with full frame sensor, ideal for cinematic shoots and low light performance.", "Cameras", "Sony", "FX3", "Like New", new BigDecimal("2500.0"), new BigDecimal("10000.0"), "Gandhipuram", 11.0168, 76.9558, rajesh);
            seedImage(eq1, "sony_fx3_seed.jpg", "image/jpeg", "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80", 154200L);

            Equipment eq2 = seedEquipment("DJI Mavic 3 Pro Drone", "Flagship triple-camera system drone, 43 min flight time, omnidirectional obstacle sensing.", "Drones", "DJI", "Mavic 3 Pro", "Like New", new BigDecimal("3000.0"), new BigDecimal("15000.0"), "Peelamedu", 11.0269, 77.0105, priya);
            seedImage(eq2, "dji_mavic_3_seed.jpg", "image/jpeg", "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80", 204800L);

            Equipment eq3 = seedEquipment("Canon RF 24-70mm f/2.8L Lens", "Versatile zoom lens with fast f/2.8 constant aperture, image stabilization, L-series optical quality.", "Lenses", "Canon", "RF 24-70mm f/2.8L", "New", new BigDecimal("1200.0"), new BigDecimal("5000.0"), "RS Puram", 11.0065, 76.9452, vikram);
            seedImage(eq3, "canon_24_70_seed.jpg", "image/jpeg", "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=800&q=80", 112000L);

            Equipment eq4 = seedEquipment("Aputure Amaran 200d LED Light", "Ultra-bright 200W daylight point-source LED light with Bowens mount, wireless app control.", "Lighting", "Aputure", "Amaran 200d", "Good", new BigDecimal("800.0"), new BigDecimal("3000.0"), "Ramanathapuram", 10.9984, 76.9844, ananya);
            seedImage(eq4, "aputure_200d_seed.jpg", "image/jpeg", "https://images.unsplash.com/photo-1563206767-5b18f218e8de?auto=format&fit=crop&w=800&q=80", 98500L);

            Equipment eq5 = seedEquipment("Rode Rodecaster Pro II Audio Mixer", "Integrated audio production studio for podcasters and streamers, with high-gain Revolution preamps.", "Audio", "Rode", "Rodecaster Pro II", "Like New", new BigDecimal("1500.0"), new BigDecimal("8000.0"), "Saravanampatti", 11.0784, 76.9944, karthik);
            seedImage(eq5, "rodecaster_pro_seed.jpg", "image/jpeg", "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80", 132400L);

            // Seed Bookings and Reviews
            seedBookingAndReview(eq1, priya, rajesh, 5, "Excellent camera! Clean sensor, high dynamic range, and the low-light performance is stellar. Rajesh was very cooperative.", "Great renter. Priya took perfect care of the camera and returned it on time.");
            seedBookingAndReview(eq2, vikram, priya, 5, "Flew the drone for a wedding shoot. Captures stunning footage, battery health is great. Priya is an awesome host.", "Vikram returned the drone clean and fully charged. Highly recommended renter.");
            seedBookingAndReview(eq3, ananya, vikram, 4, "Extremely sharp lens, autofocus is fast and silent. Minor dust on the outer barrel, but optical elements are pristine.", "Ananya is a professional shooter, took great care of the lens.");
            seedBookingAndReview(eq4, karthik, ananya, 5, "Very powerful light, illuminated the entire room easily. Great value for indie filmmakers. Easy handover.", "Karthik was prompt and friendly. Smooth transaction.");
            seedBookingAndReview(eq5, rajesh, karthik, 5, "The preamps are super clean, perfect for my podcast recording session. Simple setup. Karthik was very helpful.", "Rajesh is very polite and followed all guidelines. A+ renter.");

            // Recalculate aggregates
            recalculateAggregates(rajesh);
            recalculateAggregates(priya);
            recalculateAggregates(vikram);
            recalculateAggregates(ananya);
            recalculateAggregates(karthik);
        }
    }

    private User seedUser(String fullName, String email, Role role) {
        User user = User.builder()
                .fullName(fullName)
                .email(email)
                .password(passwordEncoder.encode("user123"))
                .role(role)
                .kycVerified(true)
                .status(AccountStatus.ACTIVE)
                .build();
        return userRepository.save(user);
    }

    private Equipment seedEquipment(String title, String description, String category, String brand, String model,
                                     String condition, BigDecimal dailyPrice, BigDecimal deposit, String area,
                                     Double lat, Double lng, User owner) {
        Equipment eq = Equipment.builder()
                .title(title)
                .description(description)
                .category(category)
                .brand(brand)
                .model(model)
                .equipmentCondition(condition)
                .dailyRentalPrice(dailyPrice)
                .securityDeposit(deposit)
                .city("Coimbatore")
                .area(area)
                .availabilityStatus(AvailabilityStatus.AVAILABLE)
                .owner(owner)
                .latitude(lat)
                .longitude(lng)
                .build();
        return equipmentRepository.save(eq);
    }

    private void seedImage(Equipment equipment, String fileName, String contentType, String fallbackUrl, Long fileSize) {
        String filePath = fallbackUrl;
        String publicId = "seed_" + fileName.replace(".", "_");

        // Look for the local seed file
        java.io.File localFile = new java.io.File("uploads/equipment/" + fileName);
        if (!localFile.exists()) {
            localFile = new java.io.File("backend/uploads/equipment/" + fileName);
        }

        if (localFile.exists() && localFile.isFile()) {
            try {
                // Upload to Cloudinary using StorageService java.io.File overload
                String uploadResult = storageService.storeFile(localFile, "equipment/" + equipment.getId());
                String[] parts = uploadResult.split(";");
                filePath = parts[0];
                publicId = parts[1];
                logger.info("Successfully uploaded local seed file '{}' to Cloudinary: {}", fileName, filePath);
            } catch (Exception e) {
                logger.error("Failed to upload local seed file '{}' to Cloudinary, using fallback: {}", fileName, e.getMessage());
            }
        } else {
            logger.info("Local seed file '{}' not found, using fallback URL: {}", fileName, filePath);
        }

        EquipmentImage img = new EquipmentImage(
                null,
                equipment,
                publicId,
                fileName,
                contentType,
                filePath,
                fileSize,
                LocalDateTime.now()
        );
        equipmentImageRepository.save(img);
    }

    private void seedBookingAndReview(Equipment equipment, User renter, User owner, int rating, String commentForOwner, String commentForRenter) {
        Booking booking = Booking.builder()
                .equipment(equipment)
                .renter(renter)
                .owner(owner)
                .startDate(LocalDate.now().minusDays(5))
                .endDate(LocalDate.now().minusDays(3))
                .totalPrice(equipment.getDailyRentalPrice().multiply(new BigDecimal("2")))
                .bookingStatus(BookingStatus.COMPLETED)
                .build();
        booking = bookingRepository.save(booking);

        // Review to Owner
        Review reviewToOwner = Review.builder()
                .booking(booking)
                .reviewer(renter)
                .reviewee(owner)
                .rating(rating)
                .comment(commentForOwner)
                .build();
        reviewRepository.save(reviewToOwner);

        // Review to Renter
        Review reviewToRenter = Review.builder()
                .booking(booking)
                .reviewer(owner)
                .reviewee(renter)
                .rating(5)
                .comment(commentForRenter)
                .build();
        reviewRepository.save(reviewToRenter);
    }

    private void recalculateAggregates(User user) {
        Double avg = reviewRepository.calculateAverageRatingForUser(user.getId());
        Integer count = reviewRepository.countReviewsForUser(user.getId());
        user.setAverageRating(avg != null ? avg : 0.0);
        user.setTotalReviews(count != null ? count : 0);
        userRepository.save(user);
    }
}
