package com.ecom.app.demo.repo;

import com.ecom.app.demo.model.CartItem;
import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartRepo extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUser(User user);

    Optional<CartItem> findByUserAndProduct(User user, Product product);

    User user(User user);
}
