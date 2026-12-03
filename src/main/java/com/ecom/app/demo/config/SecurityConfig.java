package com.ecom.app.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        //turn off csrf because we're using REST API's here
         http.csrf(csrf -> csrf.disable());

        // 2. Lock every URL in the app so unauthenticated requests are blocked
        http.authorizeHttpRequests(auth ->
                auth.requestMatchers("/api/register").permitAll()
                        .anyRequest().authenticated());

        // 3. Allow Postman to send username & password in the Basic Auth header
        http.httpBasic(Customizer.withDefaults());

        // Allow browser form for login (just in case)
        //http.formLogin(Customizer.withDefaults()); (not using browser for form login)

        // 4. Don't create login sessions in memory; treat every request independently
        http.sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }
}
