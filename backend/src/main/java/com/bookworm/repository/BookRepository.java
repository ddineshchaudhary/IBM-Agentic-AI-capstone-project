package com.bookworm.repository;

import com.bookworm.entity.Book;
import com.bookworm.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByIsFeaturedTrue();
    List<Book> findByIsBestsellerTrue();
    List<Book> findByIsNewLaunchTrue();
    List<Book> findByCategory(Category category);
    List<Book> findByCategoryId(Long categoryId);

    @Query("SELECT b FROM Book b WHERE b.active = true AND " +
           "(:categoryId IS NULL OR b.category.id = :categoryId) AND " +
           "(:format IS NULL OR b.format = :format) AND " +
           "(:language IS NULL OR b.language = :language) AND " +
           "(:minPrice IS NULL OR b.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR b.price <= :maxPrice) AND " +
           "(:search IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%')) OR LOWER(b.author) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%')))")
    List<Book> findWithFilters(@Param("categoryId") Long categoryId,
                               @Param("format") String format,
                               @Param("language") String language,
                               @Param("minPrice") BigDecimal minPrice,
                               @Param("maxPrice") BigDecimal maxPrice,
                               @Param("search") String search);

    @Query("SELECT b FROM Book b WHERE b.active = true AND b.category IN :categories AND b.id NOT IN :excludeIds")
    List<Book> findByCategoryInAndIdNotIn(@Param("categories") List<Category> categories,
                                          @Param("excludeIds") List<Long> excludeIds);

    List<Book> findByAuthor(String author);

    @Query("SELECT DISTINCT b.author FROM Book b WHERE b.active = true ORDER BY b.author")
    List<String> findAllAuthors();
}
