package com.app.ecom.repositories;

import com.app.ecom.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository // annotation allows this to become a Spring managed component
public interface UserRepository extends JpaRepository<User, Long> {
}
