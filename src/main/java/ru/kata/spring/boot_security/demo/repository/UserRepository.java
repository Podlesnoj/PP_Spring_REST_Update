package ru.kata.spring.boot_security.demo.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Старый метод оставляем для обратной совместимости
    User findByUsername(String username);

    // Новый метод с явной загрузкой ролей
    @EntityGraph(value = "User.roles", type = EntityGraph.EntityGraphType.LOAD)
    @Query("SELECT u FROM User u WHERE u.username = :username")
    Optional<User> findByUsernameWithRoles(@Param("username") String username);

    // Метод для получения всех пользователей с ролями
    @EntityGraph(value = "User.roles", type = EntityGraph.EntityGraphType.LOAD)
    @Query("SELECT u FROM User u")
    List<User> findAllWithRoles();

    // Метод для получения пользователя по ID с ролями
    @EntityGraph(value = "User.roles", type = EntityGraph.EntityGraphType.LOAD)
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findByIdWithRoles(@Param("id") Long id);
}