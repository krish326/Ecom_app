package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.JwtRequestDto;
import com.ecom.app.demo.dto.JwtResponseDto;
import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.service.UserPrincipal;
import com.ecom.app.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService){
        this.userService = userService;
    }

   @PostMapping("/register")
    public ResponseEntity<String> registerUser(@RequestBody UserRequestDto user){
        User createdUser = userService.registerUser(user);
        return new ResponseEntity<>(createdUser.getUsername(), HttpStatus.CREATED);
   }

   //returning the access token
   @PostMapping("/login")
    public ResponseEntity<JwtResponseDto> login(@RequestBody UserRequestDto user){
        try {
            JwtResponseDto jwtResponseDto = userService.verify(user);
            if (jwtResponseDto == null || jwtResponseDto.getAccessToken().isBlank() ||
                    jwtResponseDto.getRefreshToken().isBlank()) {
                return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
            }
            return new ResponseEntity<>(jwtResponseDto, HttpStatus.OK);
        } catch (AuthenticationException e) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }
   }

   @PostMapping("/refresh")
   public ResponseEntity<JwtResponseDto> jwtRefresh(@RequestBody JwtRequestDto token){
        return new ResponseEntity<>(userService.refresh(token), HttpStatus.OK);
   }

   @PostMapping("/logout")
    public ResponseEntity<HttpStatus> logout(@AuthenticationPrincipal UserPrincipal userPrincipal){

        userService.logoutUser(userPrincipal.getUser().getUsername());

        return new ResponseEntity<>(HttpStatus.OK);

   }

}
