package com.ecom.app.demo.service;

import com.ecom.app.demo.dto.JwtRequestDto;
import com.ecom.app.demo.dto.JwtResponseDto;
import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.model.RefreshToken;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.repo.RefreshTokenRepo;
import com.ecom.app.demo.repo.UserRepo;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import javax.swing.text.html.Option;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;


@Service
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepo userRepo;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RefreshTokenRepo refreshTokenRepo;
    private final UserDetailsService userDetailsService;

    public UserService( PasswordEncoder passwordEncoder,
                       UserRepo userRepo, AuthenticationManager authenticationManager,
                       JwtService jwtService, RefreshTokenRepo refreshTokenRepo,
                        UserDetailsService userDetailsService){
        this.passwordEncoder = passwordEncoder;
        this.userRepo = userRepo;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.refreshTokenRepo = refreshTokenRepo;
        this.userDetailsService = userDetailsService;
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

    public JwtResponseDto verify(UserRequestDto user){
        User inputUser = UserRequestDto.mapToUser(user);
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(inputUser.getUsername(), inputUser.getPassword()));

        if(authentication.isAuthenticated()){
            User dbUser = userRepo.findByUsername(authentication.getName());
            final String access = jwtService.generateToken(dbUser.getUsername());
            final String refresh = jwtService.generateRefreshToken(dbUser.getUsername());

            RefreshToken refreshToken = new RefreshToken();
            refreshToken.setUser(dbUser);
            refreshToken.setToken(refresh);
            refreshTokenRepo.save(refreshToken);

            JwtResponseDto jwtResponseDto = new JwtResponseDto();
            jwtResponseDto.setAccessToken(access);
            jwtResponseDto.setRefreshToken(refresh);
            return jwtResponseDto;
        }
        return null;
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public JwtResponseDto refresh(JwtRequestDto request) {
        String incomingToken = request.getRefreshToken();
        if (incomingToken == null || incomingToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token is missing");
        }

        // 1. Check DB first (rejects logged-out or already-rotated tokens)
        RefreshToken storedToken = refreshTokenRepo.findByToken(incomingToken)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        User user = storedToken.getUser();

        // 2. Verify token type, signature, subject, and expiration
        try {
            String tokenType = jwtService.extractTokenType(incomingToken);
            if (!"refresh".equalsIgnoreCase(tokenType)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not a refresh token");
            }

            UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
            if (!jwtService.validateToken(incomingToken, userDetails)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
            }
        } catch (ExpiredJwtException e) {
            // Delete only the expired row; noRollbackFor ensures this delete commits
            refreshTokenRepo.delete(storedToken);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        } catch (JwtException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }

        // 3. Generate new access token and rotate the stored refresh token
        String newAccessToken = jwtService.generateToken(user.getUsername());
        String newRefreshToken = jwtService.generateRefreshToken(user.getUsername());

        storedToken.setToken(newRefreshToken);
        refreshTokenRepo.save(storedToken);

        JwtResponseDto jwtResponseDto = new JwtResponseDto();
        jwtResponseDto.setRefreshToken(newRefreshToken);
        jwtResponseDto.setAccessToken(newAccessToken);
        return jwtResponseDto;
    }

    @Transactional
    public void logoutUser(String username) {
        User currentUser = userRepo.findByUsername(username);
        if (currentUser != null) {
            refreshTokenRepo.deleteByUser(currentUser);
        }
    }

}
