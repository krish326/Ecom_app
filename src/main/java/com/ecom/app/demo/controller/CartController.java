package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.CartResponseDto;
import com.ecom.app.demo.model.CartItem;
import com.ecom.app.demo.dto.CartRequestDto;
import com.ecom.app.demo.service.CartService;
import com.ecom.app.demo.service.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<List<CartResponseDto>> getItems(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return new ResponseEntity<>(cartService.getUserCart(userPrincipal), HttpStatus.OK);
    }

    @PostMapping("/cart/add")
    public ResponseEntity<CartResponseDto> addItemsToCart(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                                   @RequestBody CartRequestDto cartRequestDto) {
        CartResponseDto savedItem = cartService.addToCart(userPrincipal.getUser(),
                cartRequestDto.getProductId(), cartRequestDto.getQuantity());

        return new ResponseEntity<>(savedItem, HttpStatus.OK);
    }

    @PutMapping("/cart")
    public ResponseEntity<CartResponseDto> updateCart(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                               @RequestBody CartRequestDto cartRequestDto) {

        CartResponseDto updateCart = cartService.updateCart(userPrincipal.getUser(), cartRequestDto.getProductId(), cartRequestDto.getQuantity());

        return new ResponseEntity<>(updateCart, HttpStatus.OK);

    }

    @DeleteMapping("/cart/delete")
    public ResponseEntity<?> deleteItemsFromCart(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                                 @RequestBody CartRequestDto cartRequestDto) {
        cartService.deleteItemFromCart(userPrincipal.getUser(), cartRequestDto.getProductId());
        return new ResponseEntity<>(HttpStatus.OK);
    }
}
