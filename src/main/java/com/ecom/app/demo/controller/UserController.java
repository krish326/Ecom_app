package com.ecom.app.demo.controller;

import com.ecom.app.demo.model.User;
import com.ecom.app.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<?> registerUser(@RequestBody User user){
        User createdUser = userService.registerUser(user);
        return new ResponseEntity<>(createdUser.getUsername(), HttpStatus.CREATED);
   }

   @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody User user){
        String login = userService.verify(user);
        if(!Objects.equals(login, "Failure")){
            return new ResponseEntity<>(login, HttpStatus.OK);
        }
        return new ResponseEntity<>(login, HttpStatus.NOT_FOUND);
   }

}
