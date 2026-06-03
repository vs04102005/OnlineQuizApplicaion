package com.college.quiz.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.college.quiz.entity.Quiz;

public interface QuizRepository extends JpaRepository<Quiz, Long> {}
