package com.andrew.knowledge_graph.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.andrew.knowledge_graph.config.DefaultRoleInitializer;
import com.andrew.knowledge_graph.config.PasswordConfig;
import com.andrew.knowledge_graph.config.SecurityConfig;
import com.andrew.knowledge_graph.model.Role;
import com.andrew.knowledge_graph.model.User;
import com.andrew.knowledge_graph.repository.RoleRepository;
import com.andrew.knowledge_graph.repository.UserRepository;
import com.andrew.knowledge_graph.service.CustomUserDetailsService;
import com.andrew.knowledge_graph.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Signs up against empty tables, held in memory so that no database is needed. */
@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, PasswordConfig.class, JwtUtil.class,
        CustomUserDetailsService.class, DefaultRoleInitializer.class})
class SignupTests {

    private static final Map<String, String> ADA = Map.of("username", "ada", "password", "test-password");

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private DefaultRoleInitializer defaultRoleInitializer;

    @MockitoBean private UserRepository userRepository;
    @MockitoBean private RoleRepository roleRepository;

    private final List<User> users = new ArrayList<>();
    private final List<Role> roles = new ArrayList<>();

    @BeforeEach
    void startTheAppWithAnEmptyDatabase() {
        when(userRepository.findByUsername(anyString())).thenAnswer(call ->
                users.stream().filter(user -> user.getUsername().equals(call.getArgument(0))).findFirst());
        when(userRepository.save(any())).thenAnswer(call -> store(users, call.getArgument(0)));
        when(roleRepository.findByName(anyString())).thenAnswer(call ->
                roles.stream().filter(role -> role.getName().equals(call.getArgument(0))).findFirst());
        when(roleRepository.save(any())).thenAnswer(call -> store(roles, call.getArgument(0)));

        defaultRoleInitializer.run(null);
    }

    @Test
    void aNewUserCanSignUpLogInAndCallTheApi() throws Exception {
        send("/api/auth/register", ADA).andExpect(status().isOk());

        String body = send("/api/auth/login", ADA)
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String accessToken = json.readTree(body).get("accessToken").asText();

        // "/graphql" has no handler in this test slice, so 404 means the request passed security.
        mvc.perform(post("/graphql").header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void restartingTheAppDoesNotDuplicateTheRole() {
        defaultRoleInitializer.run(null);

        assertEquals(List.of("ROLE_USER"), roles.stream().map(Role::getName).toList());
    }

    private static <T> T store(List<T> table, T row) {
        table.add(row);
        return row;
    }

    private ResultActions send(String path, Map<String, String> body) throws Exception {
        return mvc.perform(post(path)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(body)));
    }
}
