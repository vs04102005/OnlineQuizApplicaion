package com.college.quiz.dto;

import lombok.Data;

@Data
public class QuestionDTO {
    private String questionText;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctAnswer;

    // Getters & Setters
}
