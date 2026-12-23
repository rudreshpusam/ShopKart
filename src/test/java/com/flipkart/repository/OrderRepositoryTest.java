package com.flipkart.repository;

import com.flipkart.model.Order;
import com.flipkart.model.OrderStatus;
import com.flipkart.model.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test") // H2 dialect + create-drop schema; the database itself is a fresh embedded one
class OrderRepositoryTest {

    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;

    private User alice;
    private User bob;

    private Order order(User user, String number, OrderStatus status, LocalDateTime date) {
        Order o = new Order();
        o.setUser(user);
        o.setOrderNumber(number);
        o.setStatus(status);
        o.setTotalAmount(new BigDecimal("500"));
        o.setFinalAmount(new BigDecimal("500"));
        o = orderRepository.saveAndFlush(o);
        o.setOrderDate(date); // @PrePersist stamps "now"; back-date it with an update
        return orderRepository.saveAndFlush(o);
    }

    private User user(String email) {
        User u = new User();
        u.setFirstName("A");
        u.setLastName("B");
        u.setEmail(email);
        u.setPassword("x");
        return userRepository.save(u);
    }

    @BeforeEach
    void setUp() {
        alice = user("alice@example.test");
        bob = user("bob@example.test");
        LocalDateTime now = LocalDateTime.now();
        order(alice, "FK-A1", OrderStatus.DELIVERED, now.minusDays(3));
        order(alice, "FK-A2", OrderStatus.PENDING, now.minusDays(1));
        order(bob, "FK-B1", OrderStatus.PENDING, now);
    }

    @Test
    void ordersAreScopedToTheirUser() {
        assertThat(orderRepository.findByUserIdOrderByOrderDateDesc(alice.getId()))
                .extracting(Order::getOrderNumber).containsExactly("FK-A2", "FK-A1");
        assertThat(orderRepository.findByUserId(bob.getId(), PageRequest.of(0, 10)).getTotalElements()).isEqualTo(1);
    }

    @Test
    void findsByOrderNumberAndStatus() {
        assertThat(orderRepository.findByOrderNumber("FK-B1")).get().extracting(o -> o.getUser().getId()).isEqualTo(bob.getId());
        assertThat(orderRepository.findByStatus(OrderStatus.PENDING)).hasSize(2);
        assertThat(orderRepository.countByStatus(OrderStatus.DELIVERED)).isEqualTo(1);
    }

    @Test
    void findsOrdersBetweenDatesAndLocksForUpdate() {
        LocalDateTime now = LocalDateTime.now();
        assertThat(orderRepository.findOrdersBetweenDates(now.minusDays(2), now.plusMinutes(1))).hasSize(2);
        Long id = orderRepository.findByOrderNumber("FK-A1").orElseThrow().getId();
        assertThat(orderRepository.findByIdForUpdate(id)).isPresent();
    }
}
