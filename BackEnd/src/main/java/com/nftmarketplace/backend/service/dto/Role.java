package com.nftmarketplace.backend.service.dto;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.*;
@Entity
@Table(name = "roles")
public class Role {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Tên vai trò, ví dụ: "admin", "user", "creator", "moderator"
    @Column(unique = true, nullable = false, length = 50)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    public Role() {

    }

    public Role(ERole name) {
        this.name = name.toString();
    }

    public String getName() {
        return name.toString(); 
    }

    public void setName(ERole name) {
        this.name = name.toString();
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @ManyToMany(mappedBy = "roles")
    private Set<UserDTO> users = new HashSet<>();

    
}
