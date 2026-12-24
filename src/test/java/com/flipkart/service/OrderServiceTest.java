package com.flipkart.service;

import com.flipkart.config.TestConfig;
import com.flipkart.dto.request.CartItemRequest;
import com.flipkart.dto.request.OrderRequest;
import com.flipkart.event.OrderPlacedEvent;
import com.flipkart.exception.BadRequestException;
import com.flipkart.kafka.InventoryConsumer;
import com.flipkart.kafka.OrderEmailConsumer;
import com.flipkart.kafka.ProcessedEventGuard;
import com.flipkart.model.Address;
import com.flipkart.model.Product;
import com.flipkart.model.Role;
import com.flipkart.model.User;
import com.flipkart.repository.AddressRepository;
import com.flipkart.repository.OrderRepository;
import com.flipkart.repository.ProductRepository;
import com.flipkart.repository.RoleRepository;
import com.flipkart.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/**
 * Runs the real OrderService against H2 to check stock is taken exactly once per order
 * and given back exactly once, and that Kafka re-deliveries are ignored.
 */
@SpringBootTest
@ActiveProfiles(TestConfig.TEST_PROFILE)
class OrderServiceTest {

    @Autowired private OrderService orderService;
    @Autowired private OrderRepository orderRepository;
    @Autowired private CartService cartService;
    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private RoleRepository roleRepository;
    @Autowired private AddressRepository addressRepository;
    @Autowired private ProcessedEventGuard guard;
    @Autowired private InventoryConsumer inventoryConsumer;

    private User customer;
    private Address address;
    private Product product;

    @BeforeEach
    void setUp() {
        User u = new User();
        u.setFirstName("Order");
        u.setLastName("Tester");
        u.setEmail("order-" + UUID.randomUUID() + "@example.test");
        u.setPassword("x");
        u.getRoles().add(roleRepository.findByName(Role.RoleType.ROLE_CUSTOMER).orElseThrow());
        customer = userRepository.save(u);
        TestConfig.loginAs(customer);

        Address a = new Address();
        a.setUser(customer);
        a.setFullName("Order Tester");
        a.setPhone("9876543210");
        a.setStreetAddress("1 MG Road");
        a.setCity("Bengaluru");
        a.setState("Karnataka");
        a.setPincode("560001");
        a.setAddressType("HOME");
        a.setCountry("India");
        a.setIsDefault(true);
        address = addressRepository.save(a);

        Product p = new Product();
        p.setName("Test Kettle " + UUID.randomUUID());
        p.setPrice(new BigDecimal("1000"));
        p.setStockQuantity(5);
        p.setAvailable(true);
        p.setCategory(productRepository.findAll().get(0).getCategory());
        product = productRepository.save(p);
    }

    @AfterEach
    void tearDown() {
        TestConfig.logout();
    }

    private int stock() {
        return productRepository.findById(product.getId()).orElseThrow().getStockQuantity();
    }

    private void addToCart(int qty) {
        CartItemRequest r = new CartItemRequest();
        r.setProductId(product.getId());
        r.setQuantity(qty);
        cartService.addToCart(r);
    }

    private OrderRequest orderRequest() {
        OrderRequest r = new OrderRequest();
        r.setShippingAddressId(address.getId());
        r.setPaymentMethod("CASH_ON_DELIVERY");
        return r;
    }

    @Test
    void placingAnOrderTakesStockOnceAndEmptiesTheCart() {
        addToCart(2);

        var order = orderService.createOrder(orderRequest());

        assertThat(order.getOrderNumber()).isNotBlank();
        assertThat(stock()).isEqualTo(3);
        assertThat(cartService.getCart().getItems()).isEmpty();
        // the same cart can't be ordered twice
        assertThatThrownBy(() -> orderService.createOrder(orderRequest()))
                .isInstanceOf(BadRequestException.class).hasMessageContaining("empty");
        assertThat(stock()).isEqualTo(3);
    }

    @Test
    void expectedDeliveryDateIsStoredWithTheOrder() {
        addToCart(1);
        OrderRequest request = orderRequest();
        request.setDeliveryPreference("EXPRESS");

        var order = orderService.createOrder(request);

        assertThat(order.getExpectedDeliveryDate()).isEqualTo(order.getOrderDate().toLocalDate().plusDays(2));
        assertThat(orderRepository.findById(order.getId()).orElseThrow().getExpectedDeliveryDate())
                .isEqualTo(order.getExpectedDeliveryDate());
    }

    @Test
    void cancellingGivesStockBackOnlyOnce() {
        addToCart(2);
        var order = orderService.createOrder(orderRequest());

        orderService.cancelOrder(order.getId());
        assertThat(stock()).isEqualTo(5);

        assertThatThrownBy(() -> orderService.cancelOrder(order.getId())).isInstanceOf(BadRequestException.class);
        assertThat(stock()).isEqualTo(5);
    }

    @Test
    void orderFailsWithoutChangingStockWhenStockRanOut() {
        addToCart(4);
        // someone else bought most of it after it went in the cart
        Product p = productRepository.findById(product.getId()).orElseThrow();
        p.setStockQuantity(1);
        productRepository.save(p);

        assertThatThrownBy(() -> orderService.createOrder(orderRequest()))
                .isInstanceOf(BadRequestException.class).hasMessageContaining("left in stock");
        assertThat(stock()).isEqualTo(1);
    }

    @Test
    void guardLetsEachEventThroughOncePerConsumer() {
        String key = "FK-" + UUID.randomUUID();
        assertThat(guard.claim("order-email-group", key)).isTrue();
        assertThat(guard.claim("order-email-group", key)).isFalse();
        assertThat(guard.claim("inventory-group", key)).isTrue();
    }

    @Test
    void redeliveredOrderEventSendsOnlyOneEmailAndNeverTouchesStock() {
        EmailService email = mock(EmailService.class);
        OrderEmailConsumer emailConsumer = new OrderEmailConsumer(email, guard);
        OrderPlacedEvent event = new OrderPlacedEvent(1L, "FK-" + UUID.randomUUID(), customer.getId(),
                customer.getEmail(), new BigDecimal("1000"),
                List.of(new OrderPlacedEvent.Item(product.getId(), 2)), LocalDateTime.now());

        emailConsumer.onOrderPlaced(event);
        emailConsumer.onOrderPlaced(event);
        inventoryConsumer.onOrderPlaced(event);
        inventoryConsumer.onOrderPlaced(event);

        verify(email, times(1)).sendOrderConfirmation(customer.getEmail(), event.orderNumber());
        assertThat(stock()).isEqualTo(5);
    }
}
