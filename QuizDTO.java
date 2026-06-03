package com.college.quiz.dto;

import java.util.List;

import lombok.Data;

@Data
public class QuizDTO {
    private String title;
    private List<QuestionDTO> questions;

    // Getters & Setters
}
