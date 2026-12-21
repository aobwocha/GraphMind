package com.andrew.knowledge_graph.config;

import com.andrew.knowledge_graph.model.Role;
import com.andrew.knowledge_graph.repository.RoleRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** Creates the role that every new user gets, so that signup works on an empty database. */
@Component
public class DefaultRoleInitializer implements ApplicationRunner {

    private static final String DEFAULT_ROLE = "ROLE_USER";

    private final RoleRepository roleRepository;

    public DefaultRoleInitializer(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (roleRepository.findByName(DEFAULT_ROLE).isEmpty()) {
            roleRepository.save(new Role(DEFAULT_ROLE));
        }
    }
}
