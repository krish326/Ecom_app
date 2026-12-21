package com.ecom.app.demo.dto;

import com.ecom.app.demo.model.CartItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartResponseDto {

    private Integer productId;
    private String name;
    private String description;
    private String brand;
    private int quantity;
    private BigDecimal price;
    private String category;
    private int stockQuantity;
    private boolean productAvailable;


    public static CartResponseDto mapToCart(CartItem cartItem){
        return new CartResponseDto(
                cartItem.getProduct().getId(),
                cartItem.getProduct().getName(),
                cartItem.getProduct().getDescription(),
                cartItem.getProduct().getBrand(),
                cartItem.getQuantity(),
                cartItem.getProduct().getPrice(),
                cartItem.getProduct().getCategory(),
                cartItem.getProduct().getStockQuantity(),
                cartItem.getProduct().isProductAvailable());
    }

}
