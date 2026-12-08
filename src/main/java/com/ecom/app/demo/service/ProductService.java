package com.ecom.app.demo.service;

import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.repo.ProductRepo;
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

    public Product addProduct(Product product, MultipartFile imageFile) throws IOException {
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageData(imageFile.getBytes());
            product.setImageType(imageFile.getContentType());

        return productRepo.save(product);
    }


    public Product updateProduct(int id, Product product, MultipartFile imageFile) throws IOException {
        Product product1 = productRepo.findById(id).orElse(null);

        if(product1 != null){
            product.setId(id);
            product.setImageData(imageFile.getBytes());
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageType(imageFile.getContentType());
            productRepo.save(product);
            return product1;
        } else {
            return null;
        }
    }

    public void deleteById(int id) {
         productRepo.deleteById(id);
    }

    public List<Product> searchProducts(String keyword) {
        return productRepo.searchProducts(keyword);
    }

}
