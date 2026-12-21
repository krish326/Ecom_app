package com.ecom.app.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Fetch;
import org.springframework.data.repository.cdi.Eager;

import java.math.BigDecimal;
import java.util.Date;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id //primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "seller_id")
    @JsonIgnore
    private User seller;
    private String name;
    private String description;
    private String brand;
    private BigDecimal price;
    private String category;
    private int stockQuantity;
    private boolean productAvailable;
    private Date releaseDate;

    private String imageName;
    //@Lob //large object (for image)
    @Column(name = "image_data", columnDefinition = "bytea")
    private byte[] imageData;
    private String imageType;
}
