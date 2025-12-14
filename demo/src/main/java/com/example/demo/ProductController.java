package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime; 
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*") 
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired // Add this
    private SaleRepository saleRepository;

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        return productRepository.save(product);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        productRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
    
   
    @PostMapping("/{id}/sell")
    public ResponseEntity<Product> sellProduct(@PathVariable Long id) {
        Optional<Product> optionalProduct = productRepository.findById(id);

        if (optionalProduct.isPresent()) {
            Product product = optionalProduct.get();
            if (product.getQty() > 0) {
                product.setQty(product.getQty() - 1);
                productRepository.save(product);

               
                Sale sale = new Sale();
                sale.setProductName(product.getName());
                sale.setPrice(product.getPrice());
                sale.setSaleDate(LocalDateTime.now());
                saleRepository.save(sale);

                return ResponseEntity.ok(product);
            } else {
                return ResponseEntity.badRequest().build(); 
            }
        } else {
            return ResponseEntity.notFound().build(); 
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        product.setName(productDetails.getName());
        product.setQty(productDetails.getQty());
        product.setPrice(productDetails.getPrice());

        final Product updatedProduct = productRepository.save(product);
        return ResponseEntity.ok(updatedProduct);
    }
}