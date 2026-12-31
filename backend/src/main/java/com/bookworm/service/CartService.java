package com.bookworm.service;

import com.bookworm.entity.Book;
import com.bookworm.entity.CartItem;
import com.bookworm.entity.User;
import com.bookworm.repository.BookRepository;
import com.bookworm.repository.CartItemRepository;
import com.bookworm.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    public List<CartItem> getCart(Long userId) {
        return cartItemRepository.findByUserId(userId);
    }

    public CartItem addToCart(Long userId, Long bookId, int quantity) {
        Book stockBook = bookRepository.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));
        if (Boolean.FALSE.equals(stockBook.getActive())) throw new RuntimeException("Book not available");
        int inStock = stockBook.getStock() == null ? 0 : stockBook.getStock();
        Optional<CartItem> existing = cartItemRepository.findByUserIdAndBookId(userId, bookId);
        int alreadyInCart = existing.map(CartItem::getQuantity).orElse(0);
        if (alreadyInCart + quantity > inStock) {
            throw new RuntimeException(inStock == 0 ? "Out of stock" : "Only " + inStock + " copies available");
        }
        if (existing.isPresent()) {
            CartItem item = existing.get();
            item.setQuantity(item.getQuantity() + quantity);
            return cartItemRepository.save(item);
        }
        User user = userRepository.findById(userId).orElseThrow();
        Book book = bookRepository.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));
        CartItem item = new CartItem();
        item.setUser(user);
        item.setBook(book);
        item.setQuantity(quantity);
        return cartItemRepository.save(item);
    }

    public CartItem updateQuantity(Long userId, Long itemId, int quantity) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        if (quantity <= 0) {
            cartItemRepository.delete(item);
            return null;
        }
        int inStock = item.getBook().getStock() == null ? 0 : item.getBook().getStock();
        if (quantity > inStock) {
            throw new RuntimeException("Only " + inStock + " copies available");
        }
        item.setQuantity(quantity);
        return cartItemRepository.save(item);
    }

    public void removeItem(Long userId, Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        cartItemRepository.delete(item);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }
}
