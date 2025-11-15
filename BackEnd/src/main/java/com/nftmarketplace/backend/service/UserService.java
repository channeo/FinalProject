package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Role;
import com.nftmarketplace.backend.domain.User;
import com.nftmarketplace.backend.domain.dto.user.RegisterDTO;
import com.nftmarketplace.backend.domain.dto.user.UserDTO;
import com.nftmarketplace.backend.domain.mapper.UserMapper;
import com.nftmarketplace.backend.repository.jpa.RoleRepository;
import com.nftmarketplace.backend.repository.jpa.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import com.nftmarketplace.backend.service.dto.*;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;


@Service
public class UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final RoleRepository roleRepository;
    public List<UserDTO> getAll() {
        return userRepository.findAll()
                .stream().map(userMapper::toDto).toList();
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Đăng ký user mới
    public UserDTO register(UserDTO user) {
        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        return userRepository.save(user);
    }

    public UserDTO create(UserDTO dto) {

        User user = userMapper.toEntity(dto);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        return userMapper.toDto(userRepository.save(user));
    // Đăng nhập: trả về Optional<User> nếu email tồn tại và password khớp
    public Optional<UserDTO> login(String email, String rawPassword) {
        Optional<UserDTO> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            UserDTO user = userOpt.get();
            if (passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    public Optional<UserDTO> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public UserDTO register(RegisterDTO dto, MultipartFile avatarFile) {

        // 1. Validate confirm password
        if (!dto.getPassword().equals(dto.getConfirmPassword())) {
            throw new RuntimeException("Password không trùng khớp");
        }

        // 2. Kiểm tra email đã tồn tại
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email đã tồn tại");
        }

        // 3. Hash password
        String hashedPassword = passwordEncoder.encode(dto.getPassword());

        // 4. Upload avatar (nếu có)
        String avatarUrl = null;
        if (avatarFile != null && !avatarFile.isEmpty()) {
            avatarUrl = saveAvatar(avatarFile);
        }

        // 5. Tạo user entity
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPasswordHash(hashedPassword);
        user.setAvatarUrl(avatarUrl);
        user.setCreatedAt(LocalDateTime.now());

        // gán role mặc định
        Role role = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Role USER không tồn tại"));
        user.setRoles(Set.of(role));

        User saved = userRepository.save(user);

        return userMapper.toDto(saved);
    }
    // Lưu file và trả về URL
    private String saveAvatar(MultipartFile file) {
        try {
            String fileName = System.currentTimeMillis() + "-" + file.getOriginalFilename();
            String rootPath = "src/main/resources/static/uploads/avatar";

            File dir = new File(rootPath);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            File serverFile = new File(dir.getAbsolutePath() + File.separator + fileName);
            file.transferTo(serverFile);

            return "/uploads/avatar/" + fileName;

        } catch (Exception e) {
            throw new RuntimeException("Lỗi upload avatar", e);
        }
    }

}

