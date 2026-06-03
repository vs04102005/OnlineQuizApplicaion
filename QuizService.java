package com.college.quiz.service;

import com.college.quiz.dto.QuizDTO;
import com.college.quiz.entity.Quiz;
import com.college.quiz.repository.QuizRepository;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuizService {

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private ModelMapper modelMapper;

    public QuizDTO addQuiz(QuizDTO quizDTO) {
        Quiz quiz = modelMapper.map(quizDTO, Quiz.class);
        quizRepository.save(quiz);
        return modelMapper.map(quiz, QuizDTO.class);
    }

    public List<QuizDTO> getAllQuizzes() {
        return quizRepository.findAll().stream()
                .map(q -> modelMapper.map(q, QuizDTO.class))
                .collect(Collectors.toList());
    }
}
