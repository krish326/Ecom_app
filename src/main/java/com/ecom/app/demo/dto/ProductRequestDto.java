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
public class ProductRequestDto {

    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private String category;
    private int stockQuantity;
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
