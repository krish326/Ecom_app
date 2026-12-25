package com.ecom.app.demo.service;

import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.model.RefreshToken;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.repo.RefreshTokenRepo;
import com.ecom.app.demo.repo.UserRepo;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;


@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepo userRepo;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenRepo refreshTokenRepo;

    public UserService( PasswordEncoder passwordEncoder,
                       UserRepo userRepo, AuthenticationManager authenticationManager,
                       JwtService jwtService, RefreshTokenRepo refreshTokenRepo){
        this.passwordEncoder = passwordEncoder;
        this.userRepo = userRepo;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.refreshTokenRepo = refreshTokenRepo;
    }

    public User registerUser(UserRequestDto user){
        User currUser = UserRequestDto.mapToUser(user);
        currUser.setPassword(passwordEncoder.encode(user.getPassword()));
        if(currUser.getRole() == null || currUser.getRole().isBlank()){
            currUser.setRole("ROLE_USER");
        } else if (!currUser.getRole().startsWith("ROLE_")){
            currUser.setRole("ROLE_" + currUser.getRole().toUpperCase());
        }
        return userRepo.save(currUser);
    }

    public Map<String, String > verify(UserRequestDto user){
        Map<String, String> map = new HashMap<>();
        User currUser = UserRequestDto.mapToUser(user);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(currUser.getUsername(), currUser.getPassword()));

        if(authentication.isAuthenticated()){
            System.out.println("authenticated");
            final String access = jwtService.generateToken(currUser.getUsername());
            final String refresh = jwtService.generateRefreshToken(currUser.getUsername());
            map.put(access, refresh);
            return map;
        }
        System.out.println("Not authenticated");
        return null;  //failure
    }

    public void logoutUser(String username) {
        User currentUser = userRepo.findByUsername(username);
        refreshTokenRepo.deleteByUser(currentUser);
    }


}
