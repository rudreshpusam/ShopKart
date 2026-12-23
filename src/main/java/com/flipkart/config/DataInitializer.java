package com.flipkart.config;

import com.flipkart.model.*;
import com.flipkart.repository.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Seeds the data the app needs to work on an empty database: the three roles, an admin account,
 * and (only when the catalogue is empty) demo categories, products and coupons.
 * Every step is idempotent, so it is safe on every start-up.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@flipkart.local}")
    private String adminEmail;

    @Value("${app.admin.password}") // from ADMIN_PASSWORD (env var or .env)
    private String adminPassword;

    @Value("${app.seed-demo-data:true}")
    private boolean seedDemoData;

    /** One-click demo logins (customer / seller / admin). Turn off with DEMO_ENABLED=false. */
    @Value("${app.demo.enabled:true}")
    private boolean demoEnabled;

    /** Demo-only password shared by the three demo accounts (not the real admin password). */
    public static final String DEMO_PASSWORD = "Demo@123";
    public static final String DEMO_CUSTOMER = "customer@demo.shopkart";
    public static final String DEMO_SELLER = "seller@demo.shopkart";
    public static final String DEMO_ADMIN = "admin@demo.shopkart";

    @Override
    @Transactional
    public void run(String... args) {
        for (Role.RoleType type : Role.RoleType.values()) {
            if (roleRepository.findByName(type).isEmpty()) {
                Role role = new Role();
                role.setName(type);
                roleRepository.save(role);
                logger.info("Seeded role {}", type);
            }
        }

        User admin = userRepository.findByEmail(adminEmail).orElseGet(() -> {
            User u = new User();
            u.setFirstName("Store");
            u.setLastName("Admin");
            u.setEmail(adminEmail);
            u.setPassword(passwordEncoder.encode(adminPassword));
            // Admin-only account: it manages the store and does not shop
            u.getRoles().add(roleRepository.findByName(Role.RoleType.ROLE_ADMIN).orElseThrow());
            logger.info("Seeded admin account {} (password from app.admin.password)", adminEmail);
            return userRepository.save(u);
        });

        if (!seedDemoData) {
            return;
        }
        if (categoryRepository.count() == 0 && productRepository.count() == 0) {
            seedCatalogue(admin);
        }
        if (couponRepository.count() == 0) {
            seedCoupons();
        }
        if (demoEnabled) {
            seedDemoAccounts(admin);
        }
    }

    /** Creates the demo accounts if they don't exist yet (never resets an existing one). */
    private void seedDemoAccounts(User storeAdmin) {
        demoAccount(DEMO_CUSTOMER, "Demo", "Customer", Role.RoleType.ROLE_CUSTOMER);
        boolean newSeller = userRepository.findByEmail(DEMO_SELLER).isEmpty();
        User seller = demoAccount(DEMO_SELLER, "Demo", "Seller", Role.RoleType.ROLE_CUSTOMER, Role.RoleType.ROLE_SELLER);
        demoAccount(DEMO_ADMIN, "Demo", "Admin", Role.RoleType.ROLE_ADMIN); // admin only: no shopping
        if (newSeller) {
            // Give the demo seller a few store products so their dashboard isn't empty
            productRepository.findAll().stream()
                    .filter(p -> p.getSeller() != null && p.getSeller().getId().equals(storeAdmin.getId()))
                    .filter(p -> p.getSku() != null && p.getSku().compareTo("FK-0017") >= 0 && p.getSku().compareTo("FK-0020") <= 0)
                    .forEach(p -> {
                        p.setSeller(seller);
                        productRepository.save(p);
                    });
        }
    }

    private User demoAccount(String email, String first, String last, Role.RoleType... roles) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User();
            u.setFirstName(first);
            u.setLastName(last);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(DEMO_PASSWORD));
            for (Role.RoleType r : roles) {
                u.getRoles().add(roleRepository.findByName(r).orElseThrow());
            }
            logger.info("Seeded demo account {}", email);
            return userRepository.save(u);
        });
    }

    private Category category(String name, String description, Category parent, String image) {
        Category c = new Category();
        c.setName(name);
        c.setDescription(description);
        c.setImageUrl(image);
        c.setParentCategory(parent);
        c.setActive(true);
        return categoryRepository.save(c);
    }

    private static String img(String seed) {
        return "https://picsum.photos/seed/" + seed + "/600/600";
    }

    private void seedCatalogue(User seller) {
        Map<String, Category> cats = new HashMap<>();
        Category electronics = category("Electronics", "Phones, laptops and gadgets", null, img("electronics"));
        cats.put("Mobiles", category("Mobiles", "Smartphones", electronics, img("mobiles")));
        cats.put("Laptops", category("Laptops", "Laptops and notebooks", electronics, img("laptops")));
        cats.put("Audio", category("Audio", "Headphones and speakers", electronics, img("audio")));
        Category fashion = category("Fashion", "Clothing and footwear", null, img("fashion"));
        cats.put("Men", category("Men's Fashion", "Clothing for men", fashion, img("menswear")));
        cats.put("Women", category("Women's Fashion", "Clothing for women", fashion, img("womenswear")));
        cats.put("Home", category("Home & Furniture", "Furniture, decor and kitchen", null, img("home")));
        cats.put("Beauty", category("Beauty & Personal Care", "Skincare, grooming and more", null, img("beauty")));
        cats.put("Sports", category("Sports & Fitness", "Gear for an active life", null, img("sports")));
        cats.put("Books", category("Books", "Fiction, non-fiction and textbooks", null, img("books")));

        Object[][] products = {
            // name, brand, category, price, discounted, stock, description
            {"Galaxy Nova 5G (8GB/128GB)", "Samsung", "Mobiles", 24999, 19999, 40, "6.6\" AMOLED display, 50MP triple camera, 5000mAh battery."},
            {"Pixel Lite 8a", "Google", "Mobiles", 39999, 34999, 25, "Clean Android, great camera, 7 years of updates."},
            {"Redmi Note Pro", "Xiaomi", "Mobiles", 17999, 13999, 60, "108MP camera, 67W fast charging, 120Hz display."},
            {"ZenBook 14 OLED", "ASUS", "Laptops", 89999, 74999, 15, "Intel Core i5, 16GB RAM, 512GB SSD, 14\" 2.8K OLED."},
            {"IdeaPad Slim 3", "Lenovo", "Laptops", 54999, 42999, 20, "Ryzen 5, 8GB RAM, 512GB SSD, 15.6\" FHD."},
            {"MacBook Air M2", "Apple", "Laptops", 114900, 99900, 10, "Apple M2 chip, 8GB RAM, 256GB SSD, 13.6\" Liquid Retina."},
            {"Rockerz 450 Wireless Headphones", "boAt", "Audio", 3990, 1499, 100, "40mm drivers, 15h playback, foldable design."},
            {"WH-CH720N Noise Cancelling", "Sony", "Audio", 14990, 9990, 35, "Active noise cancelling, 35h battery, multipoint."},
            {"Men's Slim Fit Cotton Shirt", "Peter England", "Men", 1999, 899, 80, "100% cotton, regular collar, machine washable."},
            {"Men's Running Shoes", "Puma", "Men", 4999, 2499, 50, "Lightweight mesh upper with cushioned sole."},
            {"Women's Printed Kurta", "Biba", "Women", 2499, 1199, 70, "Rayon straight kurta with ethnic print."},
            {"Women's Handbag", "Lavie", "Women", 3499, 1599, 45, "Spacious tote with zip closure."},
            {"Sheesham Wood Coffee Table", "Wakefit", "Home", 12999, 7999, 12, "Solid wood, honey finish, storage shelf."},
            {"Non-stick Cookware Set (3 pc)", "Prestige", "Home", 3995, 2199, 40, "Induction-friendly, PFOA free."},
            {"Vitamin C Face Serum 30ml", "Minimalist", "Beauty", 699, 599, 90, "10% vitamin C for brighter skin."},
            {"Trimmer BT3221", "Philips", "Beauty", 1899, 1349, 60, "Cordless, 20 length settings, 90 min runtime."},
            {"Yoga Mat 6mm", "Boldfit", "Sports", 1499, 499, 120, "Anti-slip, with carry strap."},
            {"Cricket Bat English Willow", "SG", "Sports", 8999, 6499, 18, "Grade 3 English willow, full size."},
            {"Atomic Habits", "Penguin", "Books", 799, 499, 150, "James Clear's guide to building good habits."},
            {"The Psychology of Money", "Jaico", "Books", 399, 299, 150, "Timeless lessons on wealth, greed and happiness."},
        };
        double[] ratings = {4.3, 4.6, 4.1, 4.5, 4.0, 4.8, 4.2, 4.4, 3.9, 4.1, 4.0, 3.8, 4.2, 4.3, 4.4, 4.2, 4.0, 4.5, 4.7, 4.6};
        int i = 0;
        for (Object[] row : products) {
            Product p = new Product();
            p.setName((String) row[0]);
            p.setBrand((String) row[1]);
            p.setCategory(cats.get((String) row[2]));
            p.setPrice(BigDecimal.valueOf((Integer) row[3]));
            p.setDiscountedPrice(BigDecimal.valueOf((Integer) row[4]));
            p.setStockQuantity((Integer) row[5]);
            p.setDescription((String) row[6]);
            String seed = ((String) row[0]).toLowerCase().replaceAll("[^a-z0-9]+", "-");
            p.setImageUrl(img(seed));
            p.setImageUrls(new java.util.ArrayList<>(List.of(img(seed), img(seed + "-2"), img(seed + "-3"))));
            p.setSku("FK-" + String.format("%04d", i + 1));
            p.setAvailable(true);
            p.setSeller(seller);
            p.setWarranty(row[2].equals("Books") ? null : "1 year manufacturer warranty");
            p.setAverageRating(ratings[i]);
            p.setTotalReviews(0);
            productRepository.save(p);
            i++;
        }
        logger.info("Seeded {} categories and {} demo products", categoryRepository.count(), products.length);
    }

    private void seedCoupons() {
        couponRepository.save(coupon("SAVE10", CouponType.PERCENTAGE, 10, null, 500, "10% off, up to ₹500"));
        couponRepository.save(coupon("FLAT500", CouponType.FLAT, 500, 2999, null, "₹500 off on orders above ₹2,999"));
        couponRepository.save(coupon("FREESHIP", CouponType.FREE_SHIPPING, 40, null, null, "Free delivery on any order"));
        logger.info("Seeded demo coupons SAVE10, FLAT500, FREESHIP");
    }

    private Coupon coupon(String code, CouponType type, int value, Integer minOrder, Integer maxDiscount, String description) {
        Coupon c = new Coupon();
        c.setCode(code);
        c.setDiscountType(type);
        c.setDiscountValue(BigDecimal.valueOf(value));
        c.setMinOrderAmount(minOrder != null ? BigDecimal.valueOf(minOrder) : null);
        c.setMaxDiscountAmount(maxDiscount != null ? BigDecimal.valueOf(maxDiscount) : null);
        c.setStartDate(LocalDateTime.now().minusDays(1));
        c.setEndDate(LocalDateTime.now().plusYears(1));
        c.setIsActive(true);
        c.setUsedCount(0);
        c.setDescription(description);
        return c;
    }
}
