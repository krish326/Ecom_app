package com.ecom.app.demo.service;

import com.ecom.app.demo.model.User;
import com.ecom.app.demo.repo.UserRepo;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepo userRepo;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public UserService( PasswordEncoder passwordEncoder,
                       UserRepo userRepo, AuthenticationManager authenticationManager,
                       JwtService jwtService){
        this.passwordEncoder = passwordEncoder;
        this.userRepo = userRepo;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public User registerUser(User user){
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        if(user.getRole() == null || user.getRole().isBlank()){
            user.setRole("ROLE_USER");
        } else if (!user.getRole().startsWith("ROLE_")){
            user.setRole("ROLE_" + user.getRole().toUpperCase());
        }
        return userRepo.save(user);
    }

    public String verify(User user){
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), user.getPassword()));

        if(authentication.isAuthenticated()){
            return jwtService.generateToken(user.getUsername());
        }
        return "Failure";
    }
}
