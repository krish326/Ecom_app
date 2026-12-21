package com.ecom.app.demo.dto;

import com.ecom.app.demo.model.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserRequestDto {

    private String username;
    private String password;


    public static User mapToUser(UserRequestDto userRequestDto){
        User user = new User();
        user.setUsername(userRequestDto.username);
        user.setPassword(userRequestDto.password);

        return user;
    }
}
