package com.ecom.app.demo.controller;

import com.ecom.app.demo.dto.UserRequestDto;
import com.ecom.app.demo.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserControllerTest {

//    @Test
//    void loginReturnsAccessTokenAndOnlyVerifiesCredentialsOnce() {
//        UserService userService = mock(UserService.class);
//        when(userService.verify(any(UserRequestDto.class)))
//                .thenReturn(Map.of("access-token", "refresh-token"));
//        UserController controller = new UserController(userService);
//
//        ResponseEntity<String> response = controller.login(new UserRequestDto("user", "password"));
//
//        assertEquals(HttpStatus.OK, response.getStatusCode());
//        assertEquals("access-token", response.getBody());
//        verify(userService, times(1)).verify(any(UserRequestDto.class));
//    }
//
//    @Test
//    void loginReturnsUnauthorizedWhenCredentialsAreRejected() {
//        UserService userService = mock(UserService.class);
//        when(userService.verify(any(UserRequestDto.class)))
//                .thenThrow(new BadCredentialsException("Bad credentials"));
//        UserController controller = new UserController(userService);
//
//        ResponseEntity<String> response = controller.login(new UserRequestDto("user", "wrong-password"));
//
//        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
//    }
}