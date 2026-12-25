package com.bookworm.controller;

import com.bookworm.entity.Address;
import com.bookworm.security.JwtUtil;
import com.bookworm.service.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @Autowired
    private JwtUtil jwtUtil;

    private Long getUserId(String auth) {
        return jwtUtil.extractUserId(auth.substring(7));
    }

    @GetMapping
    public ResponseEntity<List<Address>> getAddresses(@RequestHeader("Authorization") String auth) {
        return ResponseEntity.ok(addressService.getUserAddresses(getUserId(auth)));
    }

    @PostMapping
    public ResponseEntity<?> saveAddress(@RequestHeader("Authorization") String auth,
                                         @RequestBody Address address) {
        return ResponseEntity.ok(addressService.saveAddress(getUserId(auth), address));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAddress(@RequestHeader("Authorization") String auth,
                                           @PathVariable Long id,
                                           @RequestBody Address address) {
        try {
            return ResponseEntity.ok(addressService.updateAddress(getUserId(auth), id, address));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAddress(@RequestHeader("Authorization") String auth,
                                           @PathVariable Long id) {
        try {
            addressService.deleteAddress(getUserId(auth), id);
            return ResponseEntity.ok(Map.of("message", "Deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
