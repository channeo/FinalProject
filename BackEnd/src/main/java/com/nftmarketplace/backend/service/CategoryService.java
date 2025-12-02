package com.nftmarketplace.backend.service;

import com.nftmarketplace.backend.domain.Category;
import com.nftmarketplace.backend.domain.dto.CategoryDTO;
import com.nftmarketplace.backend.domain.mapper.CategoryMapper;
import com.nftmarketplace.backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository repo;
    private final CategoryMapper mapper;

    public List<CategoryDTO> getAll() {
        return repo.findAll().stream().map(mapper::toDto).toList();
    }
    public CategoryDTO get(Long id) {
        return repo.findById(id).map(mapper::toDto)
                .orElseThrow(() -> new RuntimeException("Category not found"));
    }
    public CategoryDTO create(CategoryDTO dto) {
        String name = dto.getName();
        if(repo.existsByNameIgnoreCase(name)) {
            throw new RuntimeException("Category name already exists");
        }
        return mapper.toDto(repo.save(mapper.toEntity(dto)));
    }
    public CategoryDTO update(Long id, CategoryDTO dto) {
        Category c = repo.findById(id).orElseThrow(() -> new RuntimeException("Category not found"));
        String oldName= c.getName();
        String newName = dto.getName();
        if(!oldName.equals(newName)) {
            if(repo.existsByNameIgnoreCase(newName)) {
                throw new RuntimeException("Category name already exists");

            }
        }
        c.setName(newName);
        return mapper.toDto(repo.save(c));
    }
    public void delete(Long id) { repo.deleteById(id); }
}

