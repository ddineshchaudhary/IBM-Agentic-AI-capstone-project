package com.bookworm.service;

import com.bookworm.entity.Address;
import com.bookworm.entity.User;
import com.bookworm.repository.AddressRepository;
import com.bookworm.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AddressService {

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Address> getUserAddresses(Long userId) {
        return addressRepository.findByUserId(userId);
    }

    public Address saveAddress(Long userId, Address req) {
        User user = userRepository.findById(userId).orElseThrow();
        if (req.getIsDefault() != null && req.getIsDefault()) {
            addressRepository.findByUserId(userId).forEach(a -> {
                a.setIsDefault(false);
                addressRepository.save(a);
            });
        }
        req.setUser(user);
        return addressRepository.save(req);
    }

    public Address updateAddress(Long userId, Long addressId, Address req) {
        Address existing = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        if (!existing.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        existing.setFirstName(req.getFirstName());
        existing.setLastName(req.getLastName());
        existing.setEmail(req.getEmail());
        existing.setPhone(req.getPhone());
        existing.setAddress(req.getAddress());
        existing.setCity(req.getCity());
        existing.setState(req.getState());
        existing.setCountry(req.getCountry());
        existing.setPin(req.getPin());
        existing.setIsDefault(req.getIsDefault());
        return addressRepository.save(existing);
    }

    public void deleteAddress(Long userId, Long addressId) {
        Address existing = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        if (!existing.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        addressRepository.delete(existing);
    }
}
