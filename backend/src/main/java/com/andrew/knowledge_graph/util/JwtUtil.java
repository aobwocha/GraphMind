package com.andrew.knowledge_graph.util;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

import javax.crypto.SecretKey;



@Component
public class JwtUtil {
    private final long accessTokenValidity = 1000 * 60 * 15; // 15 minutes
    private final long refreshTokenValidity = 1000 * 60 * 60 * 24; // 24 hours
    private final Key key = Jwts.SIG.HS256.key().build();
    private final String EXPECTED_ISSUER = "https://localhost:8080";

    // Tells the two kinds of token apart, so one can never be used in place of the other.
    private static final String TYPE_CLAIM = "type";
    private static final String ACCESS_TYPE = "access";
    private static final String REFRESH_TYPE = "refresh";

    public String generateAccessToken(String username) {
        return generateToken(username, ACCESS_TYPE, accessTokenValidity);
    }

    public String generateRefreshToken(String username) {
        return generateToken(username, REFRESH_TYPE, refreshTokenValidity);
    }

    /** Returns the username, or null if the token is invalid, expired or not an access token. */
    public String getAccessTokenUsername(String token) {
        return getUsername(token, ACCESS_TYPE);
    }

    /** Returns the username, or null if the token is invalid, expired or not a refresh token. */
    public String getRefreshTokenUsername(String token) {
        return getUsername(token, REFRESH_TYPE);
    }

    private String generateToken(String username, String type, long validity) {
        return Jwts.builder()
                .subject(username)
                .issuer(EXPECTED_ISSUER)
                .claim(TYPE_CLAIM, type)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + validity))
                .signWith(key)
                .compact();
    }

    private String getUsername(String token, String expectedType) {
        try {
            // Parsing also rejects a bad signature and an expired token.
            return Jwts.parser()
                    .verifyWith((SecretKey) key)
                    .requireIssuer(EXPECTED_ISSUER)
                    .require(TYPE_CLAIM, expectedType)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }
}
