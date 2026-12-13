package com.ecom.app.demo.model;

import lombok.Data;

@Data
public class CartRequest {
    private Integer productId;
    private Integer quantity;
}
