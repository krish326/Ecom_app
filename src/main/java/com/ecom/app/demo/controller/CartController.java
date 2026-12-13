package com.ecom.app.demo.controller;

import com.ecom.app.demo.model.CartItem;
import com.ecom.app.demo.model.CartRequest;
import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.service.CartService;
import com.ecom.app.demo.service.ProductService;
import com.ecom.app.demo.service.UserPrincipal;
import com.ecom.app.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.RequestEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.*;

import java.lang.annotation.Repeatable;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/cart")
    public ResponseEntity<List<CartItem>> getItems(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<CartItem> cartItems = cartService.getUserCart(userPrincipal);
        return new ResponseEntity<>(cartItems, HttpStatus.OK);
    }

    @PostMapping("/cart/add")
    public ResponseEntity<CartItem> addItemsToCart(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody CartRequest cartRequest) {
        CartItem savedItem = cartService.addToCart(userPrincipal.getUser(), cartRequest.getProductId(), cartRequest.getQuantity());

        return new ResponseEntity<>(savedItem, HttpStatus.OK);
    }

    @PutMapping("/cart")
    public ResponseEntity<?> updateCart(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody CartRequest cartRequest) {

        CartItem updateCart = cartService.updateCart(userPrincipal.getUser(), cartRequest.getProductId(), cartRequest.getQuantity());

        return new ResponseEntity<>(updateCart, HttpStatus.OK);

    }

    @DeleteMapping("/cart/delete")
    public ResponseEntity<?> deleteItemsFromCart(@AuthenticationPrincipal UserPrincipal userPrincipal, @RequestBody CartRequest cartRequest) {
        cartService.deleteItemFromCart(userPrincipal.getUser(), cartRequest.getProductId());
        return new ResponseEntity<>(HttpStatus.OK);
    }
}
