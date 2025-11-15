package com.nftmarketplace.backend.web.rest;

import com.nftmarketplace.backend.domain.dto.user.RegisterDTO;
import com.nftmarketplace.backend.domain.dto.user.UserDTO;
import com.nftmarketplace.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthResource{

    private final UserService userService;

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserDTO> register(
            @Valid @ModelAttribute RegisterDTO dto,
            @RequestPart(required = false) MultipartFile avatar
    ) {
        UserDTO result = userService.register(dto, avatar);
        return ResponseEntity.ok(result);
    }
}

