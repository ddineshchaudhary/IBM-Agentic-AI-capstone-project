package com.bookworm.service;

import com.bookworm.entity.*;
import com.bookworm.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/** Everything the admin panel needs: dashboard numbers, books, categories, orders, users, reviews. */
@Service
public class AdminService {

    public static final int LOW_STOCK_LIMIT = 10;
    public static final List<String> ORDER_STATUSES = List.of("CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED");

    @Autowired private BookRepository bookRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private CartItemRepository cartItemRepository;
    @Autowired private WishlistRepository wishlistRepository;
    @Autowired private OrderService orderService;

    // ───────────────────────── Dashboard ─────────────────────────

    public Map<String, Object> stats() {
        List<Order> orders = orderRepository.findAll();
        List<Book> books = bookRepository.findAll();
        List<Order> valid = orders.stream().filter(o -> !"CANCELLED".equals(o.getStatus())).collect(Collectors.toList());

        BigDecimal revenue = valid.stream().map(Order::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        ORDER_STATUSES.forEach(s -> byStatus.put(s, 0L));
        orders.forEach(o -> byStatus.merge(o.getStatus(), 1L, Long::sum));

        // revenue for the last 7 days
        List<Map<String, Object>> daily = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = LocalDate.now().minusDays(i);
            BigDecimal sum = valid.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().equals(day))
                    .map(Order::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            long count = valid.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().equals(day)).count();
            daily.add(Map.of("date", day.toString(), "revenue", sum, "orders", count));
        }

        // best sellers by units in non-cancelled orders
        Map<Long, int[]> units = new HashMap<>();
        Map<Long, Book> bookById = new HashMap<>();
        for (Order o : valid) {
            for (OrderItem oi : o.getOrderItems()) {
                units.computeIfAbsent(oi.getBook().getId(), k -> new int[1])[0] += oi.getQuantity();
                bookById.put(oi.getBook().getId(), oi.getBook());
            }
        }
        List<Map<String, Object>> top = units.entrySet().stream()
                .sorted((a, b) -> b.getValue()[0] - a.getValue()[0]).limit(5)
                .map(e -> {
                    Book b = bookById.get(e.getKey());
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId()); m.put("title", b.getTitle()); m.put("author", b.getAuthor());
                    m.put("unitsSold", e.getValue()[0]);
                    return m;
                }).collect(Collectors.toList());

        List<Map<String, Object>> lowStock = books.stream()
                .filter(b -> !Boolean.FALSE.equals(b.getActive()) && stockOf(b) <= LOW_STOCK_LIMIT)
                .sorted(Comparator.comparingInt(this::stockOf)).limit(10)
                .map(b -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId()); m.put("title", b.getTitle()); m.put("stock", stockOf(b));
                    return m;
                }).collect(Collectors.toList());

        List<Map<String, Object>> recent = orders.stream()
                .sorted(Comparator.comparing(Order::getCreatedAt, Comparator.nullsFirst(Comparator.naturalOrder())).reversed())
                .limit(6).map(this::orderToMap).collect(Collectors.toList());

        Map<String, Object> r = new LinkedHashMap<>();
        r.put("revenue", revenue);
        r.put("totalOrders", orders.size());
        r.put("pendingOrders", orders.stream().filter(o -> List.of("CONFIRMED", "SHIPPED").contains(o.getStatus())).count());
        r.put("totalUsers", userRepository.findAll().stream().filter(u -> !"ADMIN".equals(u.getRole())).count());
        r.put("totalBooks", books.stream().filter(b -> !Boolean.FALSE.equals(b.getActive())).count());
        r.put("lowStockCount", books.stream().filter(b -> !Boolean.FALSE.equals(b.getActive()) && stockOf(b) > 0 && stockOf(b) <= LOW_STOCK_LIMIT).count());
        r.put("outOfStockCount", books.stream().filter(b -> !Boolean.FALSE.equals(b.getActive()) && stockOf(b) == 0).count());
        r.put("ordersByStatus", byStatus);
        r.put("dailyRevenue", daily);
        r.put("topBooks", top);
        r.put("lowStock", lowStock);
        r.put("recentOrders", recent);
        r.put("lowStockLimit", LOW_STOCK_LIMIT);
        return r;
    }

    private int stockOf(Book b) { return b.getStock() == null ? 0 : b.getStock(); }

    // ───────────────────────── Books ─────────────────────────

    public List<Book> allBooks() {
        List<Book> list = bookRepository.findAll();
        list.sort(Comparator.comparing(Book::getId));
        return list;
    }

    @Transactional
    public Book createBook(Map<String, Object> body) {
        Book book = new Book();
        book.setStock(0);
        book.setActive(true);
        applyBook(book, body, true);
        return bookRepository.save(book);
    }

    @Transactional
    public Book updateBook(Long id, Map<String, Object> body) {
        Book book = bookRepository.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        applyBook(book, body, false);
        return bookRepository.save(book);
    }

    private void applyBook(Book b, Map<String, Object> body, boolean creating) {
        if (body.containsKey("title")) {
            String t = str(body.get("title"));
            if (t == null || t.isBlank()) throw new RuntimeException("Title is required");
            b.setTitle(t.trim());
        } else if (creating) throw new RuntimeException("Title is required");

        if (body.containsKey("author")) {
            String a = str(body.get("author"));
            if (a == null || a.isBlank()) throw new RuntimeException("Author is required");
            b.setAuthor(a.trim());
        } else if (creating) throw new RuntimeException("Author is required");

        if (body.containsKey("price")) {
            BigDecimal p;
            try { p = new BigDecimal(String.valueOf(body.get("price"))); }
            catch (Exception e) { throw new RuntimeException("Price must be a number"); }
            if (p.compareTo(BigDecimal.ZERO) < 0) throw new RuntimeException("Price cannot be negative");
            b.setPrice(p);
        } else if (creating) throw new RuntimeException("Price is required");

        if (body.containsKey("stock")) b.setStock(nonNegativeInt(body.get("stock"), "Stock"));
        if (body.containsKey("description")) b.setDescription(str(body.get("description")));
        if (body.containsKey("coverImage")) b.setCoverImage(blankToNull(str(body.get("coverImage"))));
        if (body.containsKey("format")) b.setFormat(blankToNull(str(body.get("format"))));
        if (body.containsKey("language") && blankToNull(str(body.get("language"))) != null) b.setLanguage(str(body.get("language")));
        if (body.containsKey("publisher")) b.setPublisher(str(body.get("publisher")));
        if (body.containsKey("aboutAuthor")) b.setAboutAuthor(str(body.get("aboutAuthor")));
        if (body.containsKey("isFeatured")) b.setIsFeatured(bool(body.get("isFeatured")));
        if (body.containsKey("isBestseller")) b.setIsBestseller(bool(body.get("isBestseller")));
        if (body.containsKey("isNewLaunch")) b.setIsNewLaunch(bool(body.get("isNewLaunch")));
        if (body.containsKey("active")) b.setActive(bool(body.get("active")));

        if (body.containsKey("categoryId") && body.get("categoryId") != null && !str(body.get("categoryId")).isBlank()) {
            Long cid = Long.valueOf(str(body.get("categoryId")));
            b.setCategory(categoryRepository.findById(cid).orElseThrow(() -> new RuntimeException("Category not found")));
        }
    }

    @Transactional
    public Book setStock(Long id, Object stock) {
        Book book = bookRepository.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        book.setStock(nonNegativeInt(stock, "Stock"));
        return bookRepository.save(book);
    }

    /** Hides the book if it was ever ordered (keeps order history intact), otherwise deletes it completely. */
    @Transactional
    public Map<String, Object> deleteBook(Long id) {
        Book book = bookRepository.findById(id).orElseThrow(() -> new RuntimeException("Book not found"));
        if (orderItemRepository.existsByBookId(id)) {
            book.setActive(false);
            bookRepository.save(book);
            return Map.of("deleted", false, "message", "Book has past orders, so it was hidden from the store instead of deleted");
        }
        cartItemRepository.deleteByBookId(id);
        wishlistRepository.deleteByBookId(id);
        reviewRepository.deleteByBookId(id);
        bookRepository.delete(book);
        return Map.of("deleted", true, "message", "Book deleted");
    }

    // ───────────────────────── Categories ─────────────────────────

    public List<Map<String, Object>> categoriesWithCounts() {
        List<Book> books = bookRepository.findAll();
        return categoryRepository.findAll().stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("name", c.getName());
            m.put("bookCount", books.stream().filter(b -> b.getCategory() != null && b.getCategory().getId().equals(c.getId())).count());
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Category createCategory(String name) {
        if (name == null || name.isBlank()) throw new RuntimeException("Category name is required");
        if (categoryRepository.existsByName(name.trim())) throw new RuntimeException("Category already exists");
        return categoryRepository.save(new Category(name.trim()));
    }

    @Transactional
    public Category renameCategory(Long id, String name) {
        if (name == null || name.isBlank()) throw new RuntimeException("Category name is required");
        Category c = categoryRepository.findById(id).orElseThrow(() -> new RuntimeException("Category not found"));
        categoryRepository.findByName(name.trim()).ifPresent(other -> {
            if (!other.getId().equals(id)) throw new RuntimeException("Category already exists");
        });
        c.setName(name.trim());
        return categoryRepository.save(c);
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (!bookRepository.findByCategoryId(id).isEmpty()) {
            throw new RuntimeException("This category still has books. Move or delete them first");
        }
        categoryRepository.deleteById(id);
    }

    // ───────────────────────── Orders ─────────────────────────

    public List<Map<String, Object>> allOrders() {
        return orderRepository.findAll().stream()
                .sorted(Comparator.comparing(Order::getCreatedAt, Comparator.nullsFirst(Comparator.naturalOrder())).reversed())
                .map(this::orderToMap).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> updateOrderStatus(Long orderId, String status) {
        if (status == null || !ORDER_STATUSES.contains(status.toUpperCase())) {
            throw new RuntimeException("Invalid status. Use one of " + ORDER_STATUSES);
        }
        status = status.toUpperCase();
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
        if ("CANCELLED".equals(order.getStatus()) && !"CANCELLED".equals(status)) {
            throw new RuntimeException("A cancelled order cannot be re-opened");
        }
        if ("CANCELLED".equals(status)) {
            orderService.cancelAndRestore(order);
        } else {
            order.setStatus(status);
            orderRepository.save(order);
        }
        return orderToMap(order);
    }

    private Map<String, Object> orderToMap(Order o) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("status", o.getStatus());
        m.put("totalAmount", o.getTotalAmount());
        m.put("subtotalAmount", o.getSubtotalAmount());
        m.put("tax", o.getTax());
        m.put("discountAmount", o.getDiscountAmount());
        m.put("couponCode", o.getCouponCode());
        m.put("giftPointsUsed", o.getGiftPointsUsed());
        m.put("paymentMethod", o.getPaymentMethod());
        m.put("createdAt", o.getCreatedAt());
        m.put("estimatedDelivery", o.getEstimatedDelivery());
        m.put("customerName", o.getUser().getUsername());
        m.put("customerEmail", o.getUser().getEmail());
        m.put("shipName", ((o.getShipFirstName() == null ? "" : o.getShipFirstName()) + " " + (o.getShipLastName() == null ? "" : o.getShipLastName())).trim());
        m.put("shipPhone", o.getShipPhone());
        m.put("shipAddress", String.join(", ", Arrays.asList(o.getShipAddress(), o.getShipCity(), o.getShipState(), o.getShipPin(), o.getShipCountry())
                .stream().filter(x -> x != null && !x.isBlank()).collect(Collectors.toList())));
        m.put("items", o.getOrderItems().stream().map(oi -> {
            Map<String, Object> i = new LinkedHashMap<>();
            i.put("bookId", oi.getBook().getId());
            i.put("title", oi.getBook().getTitle());
            i.put("quantity", oi.getQuantity());
            i.put("price", oi.getPrice());
            return i;
        }).collect(Collectors.toList()));
        return m;
    }

    // ───────────────────────── Users ─────────────────────────

    public List<Map<String, Object>> allUsers() {
        List<Order> orders = orderRepository.findAll();
        return userRepository.findAll().stream().sorted(Comparator.comparing(User::getId)).map(u -> {
            List<Order> mine = orders.stream().filter(o -> o.getUser().getId().equals(u.getId())).collect(Collectors.toList());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("email", u.getEmail());
            m.put("role", u.getRole() == null ? "USER" : u.getRole());
            m.put("giftPoints", u.getGiftPoints());
            m.put("createdAt", u.getCreatedAt());
            m.put("orderCount", mine.size());
            m.put("totalSpent", mine.stream().filter(o -> !"CANCELLED".equals(o.getStatus()))
                    .map(Order::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> setUserRole(Long targetId, String role, Long currentAdminId) {
        if (!"USER".equals(role) && !"ADMIN".equals(role)) throw new RuntimeException("Role must be USER or ADMIN");
        if (targetId.equals(currentAdminId)) throw new RuntimeException("You cannot change your own role");
        User u = userRepository.findById(targetId).orElseThrow(() -> new RuntimeException("User not found"));
        u.setRole(role);
        userRepository.save(u);
        return Map.of("id", u.getId(), "role", u.getRole());
    }

    // ───────────────────────── Reviews ─────────────────────────

    public List<Map<String, Object>> allReviews() {
        return reviewRepository.findAll().stream()
                .sorted(Comparator.comparing(Review::getCreatedAt, Comparator.nullsFirst(Comparator.naturalOrder())).reversed())
                .map(r -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", r.getId());
                    m.put("bookTitle", r.getBook().getTitle());
                    m.put("username", r.getUser().getUsername());
                    m.put("rating", r.getRating());
                    m.put("comment", r.getComment());
                    m.put("createdAt", r.getCreatedAt());
                    return m;
                }).collect(Collectors.toList());
    }

    public void deleteReview(Long id) {
        if (!reviewRepository.existsById(id)) throw new RuntimeException("Review not found");
        reviewRepository.deleteById(id);
    }

    // ───────────────────────── helpers ─────────────────────────

    private static String str(Object o) { return o == null ? null : String.valueOf(o); }
    private static String blankToNull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
    private static boolean bool(Object o) { return o instanceof Boolean ? (Boolean) o : Boolean.parseBoolean(String.valueOf(o)); }
    private static int nonNegativeInt(Object o, String label) {
        int v;
        try { v = new BigDecimal(String.valueOf(o)).intValueExact(); }
        catch (Exception e) { throw new RuntimeException(label + " must be a whole number"); }
        if (v < 0) throw new RuntimeException(label + " cannot be negative");
        return v;
    }
}
