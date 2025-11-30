package com.nftmarketplace.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    @Value("${app.upload.dir:uploads/avatars}")
    private String uploadDir;

    public String saveAvatar(MultipartFile file, Long userId) {
        try {
            // Kiểm tra file
            if (file.isEmpty()) {
                throw new RuntimeException("File không được rỗng");
            }

            // Kiểm tra định dạng ảnh
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                throw new RuntimeException("File phải là ảnh (jpg, png, gif)");
            }

            // Kiểm tra kích thước (5MB)
            if (file.getSize() > 5 * 1024 * 1024) {
                throw new RuntimeException("Ảnh quá lớn, tối đa 5MB");
            }

            // Tạo thư mục nếu chưa có
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Tạo tên file unique
            String originalFilename = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            String filename = userId + "_" + UUID.randomUUID() + fileExtension;
            Path targetLocation = uploadPath.resolve(filename);

            // Lưu file
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // Trả về URL (giả sử server serve static files từ /uploads)
            return "/uploads/avatars/" + filename;

        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi lưu file: " + e.getMessage(), e);
        }
    }
}