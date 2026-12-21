package com.ecom.app.demo.dto;

import com.ecom.app.demo.model.Product;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductResponseDto {

    private Integer id;
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private String category;
    private int stockQuantity;
    private boolean productAvailable;
    private Date releaseDate;
    private String imageUrl;

    public static ProductResponseDto fromProduct(Product product) {
        return new ProductResponseDto(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getBrand(),
                product.getPrice(),
                product.getCategory(),
                product.getStockQuantity(),
                product.isProductAvailable(),
                product.getReleaseDate(),
                "/api/product/" + product.getId() + "/image"
        );
    }
}
