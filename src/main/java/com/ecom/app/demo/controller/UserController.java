package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.model.User;
import com.ecom.app.demo.service.UserPrincipal;
import com.ecom.app.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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
        User createdUser = userService.registerUser(UserRequestDto.mapToUser(user));
        return new ResponseEntity<>(createdUser.getUsername(), HttpStatus.CREATED);
   }

   @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody UserRequestDto user){
        String jwtToken = userService.verify(UserRequestDto.mapToUser(user));
        if(!Objects.equals(jwtToken, "Failure")){
            return new ResponseEntity<>(jwtToken, HttpStatus.OK);
        }
        return new ResponseEntity<>(jwtToken, HttpStatus.NOT_FOUND);
   }

   //not implemented yet

//   @PostMapping("/refresh")
//   public ResponseEntity<String> jwtRefresh(@RequestBody UserRequestDto user){
//        return new ResponseEntity<>(" ", HttpStatus.OK);
//   }
//
//   @PostMapping("/logout")
//    public ResponseEntity<HttpStatus> logout(@AuthenticationPrincipal UserPrincipal userPrincipal){
//        userService.logoutUser(userPrincipal.getUser());
//
//        return new ResponseEntity<>(HttpStatus.OK);
//
//   }

}
