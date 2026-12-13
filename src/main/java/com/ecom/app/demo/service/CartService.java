package com.ecom.app.demo.service;

import com.ecom.app.demo.model.CartItem;
import com.ecom.app.demo.model.CartRequest;
import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.repo.CartRepo;
import com.ecom.app.demo.repo.ProductRepo;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {

    private final CartRepo cartRepo;
    private final ProductRepo productRepo;

    public CartService(CartRepo cartRepo, ProductRepo productRepo) {
        this.cartRepo = cartRepo;
        this.productRepo = productRepo;
    }


    public List<CartItem> getUserCart(UserPrincipal userPrincipal) {
        return cartRepo.findByUser(userPrincipal.getUser());
    }

    public CartItem addToCart(User user, Integer productId, int quantity) {
        Product currProduct = productRepo.findById(productId).orElseThrow(() -> new RuntimeException("Product Not Found"));
        CartItem currentUserCart = cartRepo.findByUserAndProduct(user, currProduct).orElse(null);

        if (currentUserCart == null) {
            CartItem cartItem = new CartItem();
            cartItem.setProduct(currProduct);
            cartItem.setQuantity(quantity);
            cartItem.setUser(user);

            return cartRepo.save(cartItem);
        } else {
            currentUserCart.setQuantity(currentUserCart.getQuantity() + quantity);
            return cartRepo.save(currentUserCart);
        }
    }


    public CartItem updateCart(User user, Integer productId, Integer quantity) {
        if(quantity < 0){
            throw new RuntimeException("Min quantity met!");
        }
        Product currProduct = productRepo.findById(productId).orElseThrow(() -> new RuntimeException("Product Not Found! "));
        CartItem currentUserCart = cartRepo.findByUserAndProduct(user, currProduct).orElseThrow(() -> new RuntimeException("Cart Item Not Found! "));

        currentUserCart.setQuantity(quantity);
        return cartRepo.save(currentUserCart);
    }

    public void deleteItemFromCart(User user, Integer productId) {
        Product currProduct = productRepo.findById(productId).orElseThrow(() -> new RuntimeException("Product Not Found! "));
        CartItem deleteItem = cartRepo.findByUserAndProduct(user, currProduct).orElseThrow(() -> new RuntimeException("Item Not Found! "));

        cartRepo.delete(deleteItem);
    }
}
