package com.flipkart.service;

import com.flipkart.dto.response.ApiResponse;
import com.flipkart.exception.DuplicateResourceException;
import com.flipkart.exception.ResourceNotFoundException;
import com.flipkart.model.Category;
import com.flipkart.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Cacheable(value = "categories")
    public List<Category> getAllCategories() {
        return categoryRepository.findByActiveTrue();
    }

    @Cacheable(value = "categories", key = "#id")
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    public List<Category> getParentCategories() {
        return categoryRepository.findByParentCategoryIsNull().stream()
                .filter(c -> !Boolean.FALSE.equals(c.getActive())).collect(java.util.stream.Collectors.toList());
    }

    public List<Category> getSubCategories(Long parentId) {
        return categoryRepository.findByParentCategoryId(parentId).stream()
                .filter(c -> !Boolean.FALSE.equals(c.getActive())).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "categories", allEntries = true)
    public Category createCategory(Category category) {
        if (categoryRepository.existsByName(category.getName())) {
            throw new DuplicateResourceException("Category already exists with name: " + category.getName());
        }
        category.setParentCategory(resolveParent(category.getParentId(), null));
        if (category.getActive() == null) category.setActive(true);
        return categoryRepository.save(category);
    }

    @Transactional
    @CacheEvict(value = "categories", allEntries = true)
    public Category updateCategory(Long id, Category categoryRequest) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        
        category.setName(categoryRequest.getName());
        category.setDescription(categoryRequest.getDescription());
        category.setImageUrl(categoryRequest.getImageUrl());
        category.setParentCategory(resolveParent(categoryRequest.getParentId(), id));
        category.setActive(categoryRequest.getActive() == null ? Boolean.TRUE : categoryRequest.getActive());
        
        return categoryRepository.save(category);
    }

    @Transactional
    @CacheEvict(value = "categories", allEntries = true)
    public ApiResponse deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        category.setActive(false);
        categoryRepository.save(category);
        return new ApiResponse(true, "Category deleted successfully");
    }

    /** Admin view: every category including inactive ones. */
    public List<Category> getAllCategoriesForAdmin() {
        return categoryRepository.findAll();
    }

    private Category resolveParent(Long parentId, Long selfId) {
        if (parentId == null) return null;
        if (parentId.equals(selfId)) {
            throw new com.flipkart.exception.BadRequestException("A category cannot be its own parent");
        }
        return categoryRepository.findById(parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent category not found"));
    }
}
