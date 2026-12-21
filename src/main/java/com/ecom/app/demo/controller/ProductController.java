package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.ProductRequestDto;
import com.ecom.app.demo.dto.ProductResponseDto;
import com.ecom.app.demo.model.Product;
import com.ecom.app.demo.service.ProductService;
import com.ecom.app.demo.service.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RequestMapping("/api")
@RestController
@CrossOrigin("*")
public class ProductController {

    //just a reference
    private final ProductService productService;

    //constructor injection
    public ProductController(ProductService productService){
        this.productService = productService;
    }

    @GetMapping({"/product", "/products"})
    public ResponseEntity<List<ProductResponseDto>> getAllProducts(){
        return new ResponseEntity<>(productService.getAllProduct(), HttpStatus.OK);
    }

    @GetMapping("/product/{id}")
    public ResponseEntity<ProductResponseDto> getProduct(@PathVariable int id){
        ProductResponseDto product = productService.getProductResponseById(id);
        if(product != null) {
            return new ResponseEntity<>(product, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/product")
    @PreAuthorize("hasAnyRole('SELLER', 'OWNER')")
    public ResponseEntity<?> addProduct(@RequestPart("product") ProductRequestDto product,
                                                 @RequestPart("imageFile") MultipartFile imageFile,
                                        @AuthenticationPrincipal UserPrincipal userPrincipal){
        try{
            ProductResponseDto product1 = productService.addProduct(product, imageFile, userPrincipal.getUser());
            return new ResponseEntity<>(product1, HttpStatus.CREATED);
        } catch (Exception e){
            e.printStackTrace(); // Prints the exact reason in IntelliJ's console
            return new ResponseEntity<>(e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/product/{productId}/image")
    public ResponseEntity<byte[]> getImageByProductId(@PathVariable int productId) {
        Product product = productService.getProductById(productId);
        if (product == null || product.getImageData() == null) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        return ResponseEntity.ok()
                .contentType(MediaType.valueOf(product.getImageType()))
                .body(product.getImageData());
    }



    @PutMapping("/product/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'OWNER')")
    public ResponseEntity<ProductResponseDto> updateProduct(@PathVariable int id,
                                           @RequestPart("product") ProductRequestDto product,
                                           @RequestPart("imageFile") MultipartFile imageFile,
                                           @AuthenticationPrincipal UserPrincipal userPrincipal) throws IOException {
        ProductResponseDto product1 = productService.updateProduct(id, product, imageFile, userPrincipal.getUser());

        if(product1 != null){
            return new ResponseEntity<>(product1, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/product/{id}")
    @PreAuthorize("hasAnyRole('SELLER', 'OWNER')")
    public ResponseEntity<String> deleteById(@PathVariable int id, @AuthenticationPrincipal UserPrincipal userPrincipal){
        Product product = productService.getProductById(id);

        if(product != null){
            productService.deleteById(id, userPrincipal.getUser());
            return new ResponseEntity<>("Deleted", HttpStatus.OK);
        } else {
            return new ResponseEntity<>("Product not found! ", HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/product/search")
    public ResponseEntity<List<ProductResponseDto>> searchProducts(@RequestParam String keyword){
        List<ProductResponseDto> products = productService.searchProducts(keyword);

        return new ResponseEntity<>(products, HttpStatus.OK);
    }
}
