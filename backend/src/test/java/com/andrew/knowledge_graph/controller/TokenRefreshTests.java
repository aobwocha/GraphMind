package com.andrew.knowledge_graph.controller;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyOrNullString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.andrew.knowledge_graph.config.PasswordConfig;
import com.andrew.knowledge_graph.config.SecurityConfig;
import com.andrew.knowledge_graph.repository.RoleRepository;
import com.andrew.knowledge_graph.repository.UserRepository;
import com.andrew.knowledge_graph.util.JwtUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Exercises login, refresh and the security filter chain together. No database is needed.
 * "/graphql" has no handler in this test slice, so 404 means the request passed security.
 */
@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, PasswordConfig.class, JwtUtil.class})
class TokenRefreshTests {

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private PasswordEncoder passwordEncoder;

    @MockitoBean private UserDetailsService userDetailsService;
    @MockitoBean private UserRepository userRepository;
    @MockitoBean private RoleRepository roleRepository;

    private String accessToken;
    private String refreshToken;

    @BeforeEach
    void logIn() throws Exception {
        // A new object per call, because Spring erases the password after a login.
        String hash = passwordEncoder.encode("test-password");
        when(userDetailsService.loadUserByUsername("ada")).thenAnswer(call ->
                User.withUsername("ada").password(hash).authorities("ROLE_USER").build());

        String body = send("/api/auth/login", Map.of("username", "ada", "password", "test-password"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode tokens = json.readTree(body);
        accessToken = tokens.get("accessToken").asText();
        refreshToken = tokens.get("refreshToken").asText();
    }

    @Test
    void refreshTokenIsExchangedForAWorkingAccessToken() throws Exception {
        String body = send("/api/auth/refresh", Map.of("refreshToken", refreshToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", not(emptyOrNullString())))
                .andReturn().getResponse().getContentAsString();

        callGraphql(json.readTree(body).get("accessToken").asText()).andExpect(status().isNotFound());
    }

    @Test
    void accessTokenCannotBeUsedToRefresh() throws Exception {
        send("/api/auth/refresh", Map.of("refreshToken", accessToken)).andExpect(status().isUnauthorized());
    }

    @Test
    void refreshTokenCannotBeUsedToCallTheApi() throws Exception {
        callGraphql(refreshToken).andExpect(status().isUnauthorized());
    }

    @Test
    void invalidRefreshTokenIsRejected() throws Exception {
        send("/api/auth/refresh", Map.of("refreshToken", "not-a-token")).andExpect(status().isUnauthorized());
    }

    @Test
    void invalidAccessTokenIsUnauthorizedSoTheClientKnowsToRefresh() throws Exception {
        // Without the CORS header, the browser would hide the status from the client.
        callGraphql("not-a-token")
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    private ResultActions send(String path, Map<String, String> body) throws Exception {
        return mvc.perform(post(path)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(body)));
    }

    private ResultActions callGraphql(String token) throws Exception {
        return mvc.perform(post("/graphql")
                .header("Origin", "http://localhost:5173")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"));
    }
}
