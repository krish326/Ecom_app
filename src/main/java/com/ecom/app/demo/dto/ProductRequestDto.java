package com.ecom.app.demo.dto;

import com.ecom.app.demo.model.Product;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductRequestDto {
    @NotBlank(message = "Product name required! ")
    private String name;
    private String description;
    @NotBlank(message = "Product brand is required")
    private String brand;
    @NotNull (message = "Price is required")
    @Positive(message = "Price must be greater than zero ")
    private BigDecimal price;
    @NotBlank (message = "Add a category")
    private String category;
    @NotNull(message = "Please add a quantity ")
    @PositiveOrZero(message = "Quantity must be greater than zero")
    private Integer stockQuantity;
    @NotNull(message = "please specify the availability")
    private boolean productAvailable;
    private Date releaseDate;

    public Product toProduct() {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setBrand(brand);
        product.setPrice(price);
        product.setCategory(category);
        product.setStockQuantity(stockQuantity);
        product.setProductAvailable(productAvailable);
        product.setReleaseDate(releaseDate);
        return product;
    }
}
