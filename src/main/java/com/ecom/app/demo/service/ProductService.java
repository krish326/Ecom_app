package com.ecom.app.demo.service;

import com.ecom.app.demo.dto.ProductRequestDto;
import com.ecom.app.demo.dto.ProductResponseDto;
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

    public List<ProductResponseDto> getAllProduct(){
        return productRepo.findAll().stream()
                .map(ProductResponseDto::fromProduct)
                .toList();
    }

    public Product getProductById(int id) {
        return productRepo.findById(id).orElse(null);
    }

    public ProductResponseDto getProductResponseById(int id) {
        Product product = getProductById(id);
        return product == null ? null : ProductResponseDto.fromProduct(product);
    }

    public ProductResponseDto addProduct(ProductRequestDto request, MultipartFile imageFile, User seller) throws IOException {
        Product product = request.toProduct();
        product.setImageName(imageFile.getOriginalFilename());
        product.setImageData(imageFile.getBytes());
        product.setImageType(imageFile.getContentType());
        product.setSeller(seller);

        return ProductResponseDto.fromProduct(productRepo.save(product));
    }


    public ProductResponseDto updateProduct(int id, ProductRequestDto request, MultipartFile imageFile, User currentUser) throws IOException {
        Product existing = productRepo.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }

        verifyOwnershipOrOwner(existing, currentUser);

        Product product = request.toProduct();
        product.setId(existing.getId());
        product.setSeller(existing.getSeller());
        if (imageFile != null && !imageFile.isEmpty()) {
            product.setImageData(imageFile.getBytes());
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageType(imageFile.getContentType());
        } else {
            product.setImageData(existing.getImageData());
            product.setImageName(existing.getImageName());
            product.setImageType(existing.getImageType());
        }

        return ProductResponseDto.fromProduct(productRepo.save(product));
    }

    public void deleteById(int id, User currentUser) {
        Product existing = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));

         verifyOwnershipOrOwner(existing, currentUser);
         productRepo.deleteById(id);
    }

    public List<ProductResponseDto> searchProducts(String keyword) {
        return productRepo.searchProducts(keyword).stream()
                .map(ProductResponseDto::fromProduct)
                .toList();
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
