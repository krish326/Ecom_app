package com.ecom.app.demo.service;

import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.repo.ProductRepo;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class ProductService {

    //just a reference
    private final ProductRepo productRepo;

    //constructor injection
    public ProductService(ProductRepo productRepo){
        this.productRepo = productRepo;
    }

    public List<Product> getAllProduct(){
        return productRepo.findAll();
    }

    public Product getProductById(int id) {
        return productRepo.findById(id).orElse(null);
    }

    public Product addProduct(Product product, MultipartFile imageFile, User seller) throws IOException {
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageData(imageFile.getBytes());
            product.setImageType(imageFile.getContentType());
            product.setSeller(seller);

        return productRepo.save(product);
    }


    public Product updateProduct(int id, Product product, MultipartFile imageFile, User currentUser) throws IOException {
        Product product1 = productRepo.findById(id).orElse(null);

        verifyOwnershipOrOwner(product1, currentUser);

        if(product1 != null){
            product.setId(id);
            product.setSeller(product1.getSeller());
            product.setImageData(imageFile.getBytes());
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageType(imageFile.getContentType());
            productRepo.save(product);
            return product1;
        } else {
            return null;
        }
    }

    public void deleteById(int id, User currentUser) {
        Product existing = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));

         verifyOwnershipOrOwner(existing, currentUser);
         productRepo.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
        return productRepo.searchProducts(keyword);
    }

    private void verifyOwnershipOrOwner(Product product, User currentUser) {
        boolean isOwner = "ROLE_OWNER".equals(currentUser.getRole());
        boolean isProductSeller = product.getSeller() != null
                && product.getSeller().getId().equals(currentUser.getId());

        if (!isOwner && !isProductSeller) {
            throw new AccessDeniedException("You can only modify your own products");
        }
    }

}
