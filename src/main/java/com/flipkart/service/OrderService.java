package com.flipkart.service;

import com.flipkart.dto.request.OrderRequest;
import com.flipkart.dto.response.OrderItemResponse;
import com.flipkart.dto.response.OrderResponse;
import com.flipkart.event.OrderPlacedEvent;
import com.flipkart.exception.BadRequestException;
import com.flipkart.exception.ForbiddenException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.kafka.OrderEventProducer;
import com.flipkart.model.*;
import com.flipkart.repository.*;
import com.flipkart.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderService {

    /** Orders at or above this amount ship free. */
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = BigDecimal.valueOf(500);
    private static final BigDecimal STANDARD_SHIPPING = BigDecimal.valueOf(40);
    /** Added to the shipping charge for the faster delivery options. */
    static final BigDecimal EXPRESS_EXTRA = BigDecimal.valueOf(99);
    static final BigDecimal SAME_DAY_EXTRA = BigDecimal.valueOf(199);

    private static final Set<OrderStatus> CANCELLABLE =
        EnumSet.of(OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING);

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final PaymentRepository paymentRepository;
    private final CouponService couponService;
    private final OrderEventProducer orderEventProducer;
    private final DeliveryEstimateService deliveryEstimateService;

    private User getCurrentUser() {
        UserPrincipal p = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(p.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
            .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    private Order findOwnedOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        checkAccess(order);
        return order;
    }

    /** Same as findOwnedOrder but row-locked, for changes that move stock or money. */
    private Order findOwnedOrderForUpdate(Long orderId) {
        Order order = orderRepository.findByIdForUpdate(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        checkAccess(order);
        return order;
    }

    private void checkAccess(Order order) {
        if (isAdmin()) return;
        UserPrincipal p = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (order.getUser() == null || !order.getUser().getId().equals(p.getId())) {
            throw new ForbiddenException("You do not have access to this order");
        }
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        User user = getCurrentUser();
        Cart cart = cartRepository.findByUserId(user.getId())
            .orElseThrow(() -> new BadRequestException("Your cart is empty"));
        if (cart.getCartItems().isEmpty()) {
            throw new BadRequestException("Your cart is empty");
        }

        Address shipping = resolveAddress(request.getShippingAddressId(), user);
        Address billing = request.getBillingAddressId() != null
            ? resolveAddress(request.getBillingAddressId(), user) : shipping;

        PaymentMethod paymentMethod;
        try {
            paymentMethod = request.getPaymentMethod() == null || request.getPaymentMethod().isBlank()
                ? PaymentMethod.CASH_ON_DELIVERY : PaymentMethod.valueOf(request.getPaymentMethod());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Unknown payment method: " + request.getPaymentMethod());
        }

        List<OrderItem> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalItems = 0;
        for (CartItem ci : cart.getCartItems()) {
            Product product = ci.getProduct();
            if (!product.isAvailable()) {
                throw new BadRequestException(product.getName() + " is no longer available");
            }
            // Conditional UPDATE: two orders racing for the last units can't both succeed,
            // and stock is only ever taken here, once, inside the order's transaction.
            if (productRepository.decrementStock(product.getId(), ci.getQuantity()) == 0) {
                throw new BadRequestException("Only " + product.getStockQuantity() + " unit(s) of "
                    + product.getName() + " left in stock");
            }

            OrderItem oi = new OrderItem();
            oi.setProduct(product);
            oi.setQuantity(ci.getQuantity());
            oi.setPrice(ci.getPrice());
            oi.setSize(ci.getSize());
            oi.setColor(ci.getColor());
            oi.setTotalPrice(ci.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity())));
            oi.setStatus("ORDERED");
            items.add(oi);
            subtotal = subtotal.add(oi.getTotalPrice());
            totalItems += ci.getQuantity();
        }

        String couponCode = request.getCouponCode() != null && !request.getCouponCode().isBlank()
            ? request.getCouponCode().trim().toUpperCase() : cart.getCouponCode();
        BigDecimal discount = BigDecimal.ZERO;
        if (couponCode != null) {
            discount = couponService.discountFor(couponCode, subtotal);
        }
        BigDecimal afterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal shippingCharge = afterDiscount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
            ? BigDecimal.ZERO : STANDARD_SHIPPING;
        if ("EXPRESS".equalsIgnoreCase(request.getDeliveryPreference())) {
            shippingCharge = shippingCharge.add(EXPRESS_EXTRA);
        } else if ("SAME_DAY".equalsIgnoreCase(request.getDeliveryPreference())) {
            shippingCharge = shippingCharge.add(SAME_DAY_EXTRA);
        }

        Order order = new Order();
        order.setUser(user);
        order.setOrderItems(items);
        order.setShippingAddress(shipping);
        order.setBillingAddress(billing);
        order.setTotalAmount(subtotal);
        order.setDiscount(discount);
        order.setShippingCharge(shippingCharge);
        order.setTax(BigDecimal.ZERO); // prices are GST-inclusive
        order.setFinalAmount(afterDiscount.add(shippingCharge));
        order.setTotalItems(totalItems);
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus(PaymentStatus.PENDING);
        // Cash on delivery is confirmed straight away; online orders wait until the payment is approved (PaymentService)
        order.setStatus(paymentMethod == PaymentMethod.CASH_ON_DELIVERY ? OrderStatus.CONFIRMED : OrderStatus.PENDING);
        order.setOrderNotes(request.getOrderNotes());
        order.setGiftWrap(Boolean.TRUE.equals(request.getGiftWrap()));
        order.setGiftMessage(request.getGiftMessage());
        order.setExpectedDeliveryDate(deliveryEstimateService.estimate(request.getDeliveryPreference(), LocalDateTime.now()));
        items.forEach(oi -> oi.setOrder(order));
        orderRepository.save(order);

        if (couponCode != null) {
            couponService.markUsed(couponCode);
        }
        cart.getCartItems().clear();
        cart.setCouponCode(null);
        cart.setTotalItems(0);
        cart.setTotalAmount(BigDecimal.ZERO);
        cart.setDiscount(BigDecimal.ZERO);
        cart.setFinalAmount(BigDecimal.ZERO);
        cartRepository.save(cart);

        orderEventProducer.publishAfterCommit(toOrderPlacedEvent(order, user));
        return convertToResponse(order);
    }

    private Address resolveAddress(Long addressId, User user) {
        if (addressId != null) {
            return addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new BadRequestException("Selected address was not found"));
        }
        return addressRepository.findByUserIdAndIsDefaultTrue(user.getId())
            .or(() -> addressRepository.findByUserId(user.getId()).stream().findFirst())
            .orElseThrow(() -> new BadRequestException("Please add a delivery address"));
    }

    private OrderPlacedEvent toOrderPlacedEvent(Order order, User user) {
        List<OrderPlacedEvent.Item> eventItems = order.getOrderItems().stream()
            .map(oi -> new OrderPlacedEvent.Item(
                oi.getProduct() != null ? oi.getProduct().getId() : null,
                oi.getQuantity()))
            .collect(Collectors.toList());
        return new OrderPlacedEvent(
            order.getId(),
            order.getOrderNumber(),
            user.getId(),
            user.getEmail(),
            order.getFinalAmount(),
            eventItems,
            order.getOrderDate() != null ? order.getOrderDate() : LocalDateTime.now());
    }

    public Page<OrderResponse> getUserOrders(Pageable pageable) {
        return orderRepository.findByUserId(getCurrentUser().getId(), pageable).map(this::convertToResponse);
    }

    public OrderResponse getOrderById(Long id) {
        return convertToResponse(findOwnedOrder(id));
    }

    public List<OrderResponse> getOrdersByStatus(String status) {
        return orderRepository.findByStatus(parseStatus(status)).stream()
            .map(this::convertToResponse).collect(Collectors.toList());
    }

    public OrderResponse trackOrder(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber.trim())
            .orElseThrow(() -> new ResourceNotFoundException("No order found with number " + orderNumber));
        checkAccess(order);
        return convertToResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        Order order = findOwnedOrderForUpdate(orderId);
        doCancel(order);
        return convertToResponse(orderRepository.save(order));
    }

    private void doCancel(Order order) {
        if (!CANCELLABLE.contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be cancelled once it is " + order.getStatus());
        }
        restock(order);
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationDate(LocalDateTime.now());
        order.getOrderItems().forEach(oi -> oi.setStatus("CANCELLED"));
        refundIfPaid(order, OrderStatus.CANCELLED);
    }

    @Transactional
    public OrderResponse returnOrder(Long orderId, String reason) {
        Order order = findOwnedOrderForUpdate(orderId);
        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new BadRequestException("Only delivered orders can be returned");
        }
        if (order.getDeliveryDate() != null && order.getDeliveryDate().plusDays(7).isBefore(LocalDateTime.now())) {
            throw new BadRequestException("The 7-day return window for this order has closed");
        }
        restock(order);
        order.setStatus(OrderStatus.RETURNED);
        order.getOrderItems().forEach(oi -> oi.setStatus("RETURNED"));
        if (reason != null && !reason.isBlank()) {
            String notes = order.getOrderNotes() == null ? "" : order.getOrderNotes() + "\n";
            String combined = notes + "Return reason: " + reason;
            order.setOrderNotes(combined.length() > 500 ? combined.substring(0, 500) : combined);
        }
        refundIfPaid(order, OrderStatus.RETURNED);
        return convertToResponse(orderRepository.save(order));
    }

    private void restock(Order order) {
        for (OrderItem oi : order.getOrderItems()) {
            Product p = oi.getProduct();
            if (p != null) {
                productRepository.incrementStock(p.getId(), oi.getQuantity());
            }
        }
    }

    private void refundIfPaid(Order order, OrderStatus reason) {
        if (order.getPaymentStatus() == PaymentStatus.COMPLETED) {
            paymentRepository.findByOrderId(order.getId()).ifPresent(payment -> {
                payment.setStatus(PaymentStatus.REFUNDED);
                payment.setRefundAmount(payment.getAmount());
                payment.setRefundDate(LocalDateTime.now());
                payment.setRefundStatus("REFUNDED (" + reason + ")");
                paymentRepository.save(payment);
            });
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        } else if (order.getPaymentStatus() == PaymentStatus.PENDING) {
            order.setPaymentStatus(PaymentStatus.CANCELLED);
            // An online payment still waiting for approval ends with the order
            paymentRepository.findByOrderIdForUpdate(order.getId())
                .filter(payment -> payment.getStatus() == PaymentStatus.PENDING)
                .ifPresent(payment -> payment.setStatus(PaymentStatus.CANCELLED));
        }
    }

    public ResponseEntity<byte[]> downloadInvoice(Long orderId) {
        Order order = findOwnedOrder(orderId);
        String html = buildInvoiceHtml(order);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"invoice-" + order.getOrderNumber() + ".html\"")
            .contentType(MediaType.TEXT_HTML)
            .body(html.getBytes(StandardCharsets.UTF_8));
    }

    public Page<OrderResponse> getAllOrders(String status, Pageable pageable) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return orderRepository.findByStatus(parseStatus(status), pageable).map(this::convertToResponse);
        }
        return orderRepository.findAllOrders(pageable).map(this::convertToResponse);
    }

    public Page<OrderResponse> getAllOrders(Pageable pageable) {
        return getAllOrders(null, pageable);
    }

    /** Forward-only status moves an admin may make (the admin UI offers the same choices). */
    private static final java.util.Map<OrderStatus, java.util.Set<OrderStatus>> ALLOWED_MOVES = java.util.Map.of(
        OrderStatus.PENDING, java.util.Set.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
        OrderStatus.CONFIRMED, java.util.Set.of(OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.CANCELLED),
        OrderStatus.PROCESSING, java.util.Set.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
        OrderStatus.SHIPPED, java.util.Set.of(OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED),
        OrderStatus.OUT_FOR_DELIVERY, java.util.Set.of(OrderStatus.DELIVERED),
        OrderStatus.DELIVERED, java.util.Set.of(OrderStatus.RETURNED)
    );

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findByIdForUpdate(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        OrderStatus next = parseStatus(status);
        OrderStatus current = order.getStatus();
        if (current == OrderStatus.CANCELLED || current == OrderStatus.RETURNED || current == OrderStatus.REFUNDED) {
            throw new BadRequestException("Order is already " + current + " and cannot be changed");
        }
        if (!ALLOWED_MOVES.getOrDefault(current, java.util.Set.of()).contains(next)) {
            throw new BadRequestException("An order that is " + current + " cannot be moved to " + next);
        }
        switch (next) {
            case CANCELLED -> doCancel(order);
            case SHIPPED -> {
                if (order.getTrackingNumber() == null) {
                    order.setTrackingNumber("TRK" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
                    order.setCourierName("Ekart Logistics");
                }
                order.setStatus(next);
                order.getOrderItems().forEach(oi -> oi.setStatus("SHIPPED"));
            }
            case DELIVERED -> {
                order.setStatus(next);
                order.setDeliveryDate(LocalDateTime.now());
                order.getOrderItems().forEach(oi -> oi.setStatus("DELIVERED"));
                if (order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                        && order.getPaymentStatus() != PaymentStatus.COMPLETED) {
                    recordCodPayment(order);
                }
            }
            case RETURNED -> {
                restock(order);
                order.setStatus(next);
                refundIfPaid(order, OrderStatus.RETURNED);
            }
            default -> order.setStatus(next);
        }
        return convertToResponse(orderRepository.save(order));
    }

    /** Cash collected on delivery: store a completed payment so it counts towards revenue. */
    private void recordCodPayment(Order order) {
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElseGet(Payment::new);
        payment.setOrder(order);
        payment.setAmount(order.getFinalAmount());
        payment.setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY);
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setCurrency("INR");
        payment.setTransactionId("COD-" + order.getOrderNumber());
        payment.setGatewayResponse("Cash collected on delivery");
        payment.setPaymentDate(LocalDateTime.now());
        payment.setDescription("Cash on delivery for order " + order.getOrderNumber());
        paymentRepository.save(payment);
        order.setPaymentStatus(PaymentStatus.COMPLETED);
    }

    private OrderStatus parseStatus(String status) {
        try {
            return OrderStatus.valueOf(status.trim().toUpperCase());
        } catch (Exception e) {
            throw new BadRequestException("Unknown order status: " + status);
        }
    }

    private String formatAddress(Address a) {
        if (a == null) return null;
        StringBuilder sb = new StringBuilder();
        sb.append(a.getFullName()).append(", ").append(a.getStreetAddress());
        if (a.getLandmark() != null && !a.getLandmark().isBlank()) sb.append(", near ").append(a.getLandmark());
        sb.append(", ").append(a.getCity()).append(", ").append(a.getState()).append(" - ").append(a.getPincode());
        sb.append(" (Phone: ").append(a.getPhone()).append(")");
        return sb.toString();
    }

    private OrderResponse convertToResponse(Order order) {
        List<OrderItemResponse> items = order.getOrderItems().stream().map(oi -> {
            Product p = oi.getProduct();
            return OrderItemResponse.builder()
                .productId(p != null ? p.getId() : null)
                .productName(p != null ? p.getName() : "Removed product")
                .productImage(p != null ? p.getImageUrl() : null)
                .quantity(oi.getQuantity())
                .price(oi.getPrice())
                .discount(oi.getDiscount())
                .totalPrice(oi.getTotalPrice())
                .size(oi.getSize())
                .color(oi.getColor())
                .status(oi.getStatus())
                .build();
        }).collect(Collectors.toList());
        User u = order.getUser();
        return OrderResponse.builder()
            .id(order.getId())
            .orderNumber(order.getOrderNumber())
            .userId(u != null ? u.getId() : null)
            .userName(u != null ? u.getFirstName() + " " + u.getLastName() : null)
            .items(items)
            .totalAmount(order.getTotalAmount())
            .shippingCharge(order.getShippingCharge())
            .tax(order.getTax())
            .discount(order.getDiscount())
            .finalAmount(order.getFinalAmount())
            .status(order.getStatus().name())
            .paymentMethod(order.getPaymentMethod() != null ? order.getPaymentMethod().name() : "")
            .paymentStatus(order.getPaymentStatus() != null ? order.getPaymentStatus().name() : "")
            .shippingAddress(formatAddress(order.getShippingAddress()))
            .billingAddress(formatAddress(order.getBillingAddress()))
            .orderDate(order.getOrderDate())
            .deliveryDate(order.getDeliveryDate())
            .expectedDeliveryDate(deliveryEstimateService.expectedDate(order))
            .cancellationDate(order.getCancellationDate())
            .trackingNumber(order.getTrackingNumber())
            .courierName(order.getCourierName())
            .orderNotes(order.getOrderNotes())
            .giftWrap(order.getGiftWrap())
            .giftMessage(order.getGiftMessage())
            .totalItems(order.getTotalItems() != null ? order.getTotalItems()
                : items.stream().mapToInt(i -> i.getQuantity() == null ? 0 : i.getQuantity()).sum())
            .build();
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private static String money(BigDecimal v) {
        return v == null ? "0.00" : v.setScale(2, java.math.RoundingMode.HALF_UP).toPlainString();
    }

    private String buildInvoiceHtml(Order order) {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");
        StringBuilder rows = new StringBuilder();
        for (OrderItem oi : order.getOrderItems()) {
            rows.append("<tr><td>").append(esc(oi.getProduct() != null ? oi.getProduct().getName() : "Item"))
                .append("</td><td style='text-align:center'>").append(oi.getQuantity())
                .append("</td><td style='text-align:right'>&#8377;").append(money(oi.getPrice()))
                .append("</td><td style='text-align:right'>&#8377;").append(money(oi.getTotalPrice()))
                .append("</td></tr>");
        }
        User u = order.getUser();
        return "<!DOCTYPE html><html><head><meta charset='utf-8'><title>Invoice " + esc(order.getOrderNumber()) + "</title>"
            + "<style>body{font-family:Arial,sans-serif;max-width:800px;margin:24px auto;color:#222}"
            + "h1{color:#2874f0}table{width:100%;border-collapse:collapse;margin-top:16px}"
            + "th,td{border:1px solid #ddd;padding:8px}th{background:#f1f3f6;text-align:left}"
            + ".totals td{border:none;padding:4px 8px}.muted{color:#666;font-size:13px}</style></head><body>"
            + "<h1>Shopkart &mdash; Tax Invoice</h1>"
            + "<p><b>Order:</b> " + esc(order.getOrderNumber()) + "<br><b>Date:</b> "
            + (order.getOrderDate() != null ? order.getOrderDate().format(fmt) : "") + "<br><b>Status:</b> " + order.getStatus()
            + "<br><b>Payment:</b> " + (order.getPaymentMethod() != null ? order.getPaymentMethod() : "") + " ("
            + (order.getPaymentStatus() != null ? order.getPaymentStatus() : "") + ")</p>"
            + "<p><b>Billed to:</b> " + esc(u != null ? u.getFirstName() + " " + u.getLastName() + " <" + u.getEmail() + ">" : "")
            + "<br><b>Ship to:</b> " + esc(formatAddress(order.getShippingAddress())) + "</p>"
            + "<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>"
            + rows + "</tbody></table>"
            + "<table class='totals' style='width:300px;margin-left:auto'>"
            + "<tr><td>Subtotal</td><td style='text-align:right'>&#8377;" + money(order.getTotalAmount()) + "</td></tr>"
            + "<tr><td>Discount</td><td style='text-align:right'>-&#8377;" + money(order.getDiscount()) + "</td></tr>"
            + "<tr><td>Shipping</td><td style='text-align:right'>&#8377;" + money(order.getShippingCharge()) + "</td></tr>"
            + "<tr><td><b>Total</b></td><td style='text-align:right'><b>&#8377;" + money(order.getFinalAmount()) + "</b></td></tr></table>"
            + "<p class='muted'>Prices are inclusive of GST. This is a computer-generated invoice.</p></body></html>";
    }
}
