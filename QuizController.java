package com.college.quiz.controller;

import com.college.quiz.dto.QuizDTO;
import com.college.quiz.service.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "*")
public class QuizController {

    @Autowired
    private QuizService quizService;

    @PostMapping
    public QuizDTO createQuiz(@RequestBody QuizDTO quizDTO) {
        return quizService.addQuiz(quizDTO);
    }

    @GetMapping
    public List<QuizDTO> getQuizzes() {
        return quizService.getAllQuizzes();
    }
}
