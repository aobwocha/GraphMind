package com.andrew.knowledge_graph;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.andrew.knowledge_graph.model.Node;
import com.andrew.knowledge_graph.model.Relationship;
import com.andrew.knowledge_graph.model.RelationshipType;
import com.andrew.knowledge_graph.repository.NodeRepository;
import com.andrew.knowledge_graph.repository.RelationshipRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

/** These tests need a running PostgreSQL database. */
@SpringBootTest
class KnowledgeGraphApplicationTests {

	@Autowired private NodeRepository nodes;
	@Autowired private RelationshipRepository relationships;
	@Autowired private EntityManager entityManager;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void keepsNotesOfAnyLength() {
		String notes = "x".repeat(10_000);

		Node node = nodes.saveAndFlush(new Node("Long notes", notes));
		Relationship link = relationships.saveAndFlush(
				new Relationship(RelationshipType.RELATED_TO, notes, node.getId(), node.getId()));
		entityManager.clear();

		assertEquals(notes, nodes.findById(node.getId()).orElseThrow().getDescription());
		assertEquals(notes, relationships.findById(link.getId()).orElseThrow().getNotes());
	}

}
