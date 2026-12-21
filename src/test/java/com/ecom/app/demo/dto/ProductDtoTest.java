package com.ecom.app.demo.dto;

import com.ecom.app.demo.model.Product;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;

class ProductDtoTest {

    @Test
    void requestDtoMapsProductFieldsWithoutImageData() {
        Date releaseDate = new Date();
        ProductRequestDto request = new ProductRequestDto(
                "Phone", "A phone", "Brand", new BigDecimal("99.99"), "Electronics", 5, true, releaseDate
        );

        Product product = request.toProduct();

        assertNull(product.getId());
        assertEquals("Phone", product.getName());
        assertEquals("A phone", product.getDescription());
        assertEquals("Brand", product.getBrand());
        assertEquals(new BigDecimal("99.99"), product.getPrice());
        assertEquals("Electronics", product.getCategory());
        assertEquals(5, product.getStockQuantity());
        assertEquals(true, product.isProductAvailable());
        assertEquals(releaseDate, product.getReleaseDate());
        assertNull(product.getImageData());
    }

    @Test
    void responseDtoMapsProductDetailsWithoutImageBytes() {
        Product product = new Product();
        product.setId(42);
        product.setName("Phone");
        product.setPrice(new BigDecimal("99.99"));
        product.setImageData(new byte[]{1, 2, 3});

        ProductResponseDto response = ProductResponseDto.fromProduct(product);

        assertEquals(42, response.getId());
        assertEquals("Phone", response.getName());
        assertEquals(new BigDecimal("99.99"), response.getPrice());
        assertEquals("/api/product/42/image", response.getImageUrl());
        assertFalse(java.util.Arrays.stream(ProductResponseDto.class.getDeclaredFields())
                .anyMatch(field -> field.getType() == byte[].class));
    }
}