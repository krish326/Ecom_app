package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.service.UserPrincipal;
import com.ecom.app.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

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

   //returning both access and refresh token
   @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserRequestDto user){
        Map<String, String> tokens = userService.verify(user);
        if(userService.verify(user) == null){
            return new ResponseEntity<>("Failure", HttpStatus.OK);
        }
        return new ResponseEntity<>(tokens, HttpStatus.NOT_FOUND);
   }

   //not implemented yet
   @PostMapping("/refresh")
   public ResponseEntity<String> jwtRefresh(@RequestBody UserRequestDto user){
        return new ResponseEntity<>(" ", HttpStatus.OK);
   }

   @PostMapping("/logout")
    public ResponseEntity<HttpStatus> logout(@AuthenticationPrincipal UserPrincipal userPrincipal){

        userService.logoutUser(userPrincipal.getUser().getUsername());

        return new ResponseEntity<>(HttpStatus.OK);

   }

}
