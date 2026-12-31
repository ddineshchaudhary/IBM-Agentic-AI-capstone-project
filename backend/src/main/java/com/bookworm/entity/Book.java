package com.bookworm.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Table(name = "books")
@Data
public class Book {

    public Book() {}
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String author;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(name = "cover_image")
    private String coverImage;

    private String format;

    private String language = "English";

    private Double rating = 4.0;

    private Integer sells = 0;

    private String publisher;

    @Column(name = "about_author", columnDefinition = "TEXT")
    private String aboutAuthor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;

    // Copies available in stock (existing books start with 50)
    @Column(columnDefinition = "integer default 50")
    private Integer stock = 50;

    // false = hidden from the storefront (soft delete)
    @Column(columnDefinition = "boolean default true")
    private Boolean active = true;

    @Column(name = "is_featured")
    private Boolean isFeatured = false;

    @Column(name = "is_bestseller")
    private Boolean isBestseller = false;

    @Column(name = "is_new_launch")
    private Boolean isNewLaunch = false;
}
