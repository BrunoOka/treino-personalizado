"use client"

import { useState } from "react"
import QuestionCard from "./question-card"
import WorkoutResult from "./workout-result"
import ProgressBar from "./progress-bar"

interface Answer {
  type: string
  value: string | string[]
}

const QuizContainer = () => {
  const [currentStep, setCurrentStep] = useState<"intro" | "quiz" | "result">("intro")
  const [answers, setAnswers] = useState<{ [key: string]: string | string[] }>({})
  const [currentQuestion, setCurrentQuestion] = useState(0)

  const questions = [
    {
      id: "gender",
      question: "Qual é o seu sexo/gênero?",
      type: "single",
      options: [
        { label: "Feminino", value: "female", emoji: "👩" },
        { label: "Masculino", value: "male", emoji: "👨" },
      ],
    },
    {
      id: "experience",
      question: "Qual é seu nível de experiência?",
      type: "single",
      options: [
        { label: "Iniciante", value: "beginner", emoji: "🌱" },
        { label: "Intermediário", value: "intermediate", emoji: "💪" },
        { label: "Avançado", value: "advanced", emoji: "🏆" },
      ],
    },
    {
      id: "goal",
      question: "Qual é seu objetivo principal?",
      type: "single",
      options: [
        { label: "Emagrecimento", value: "weightLoss", emoji: "🔥" },
        { label: "Ganho de Massa", value: "muscleGain", emoji: "💪" },
        { label: "Resistência", value: "endurance", emoji: "⛹️" },
        { label: "Equilíbrio", value: "balance", emoji: "🧘" },
      ],
    },
    {
      id: "restriction",
      question: "Tem alguma limitação ou lesão?",
      type: "single",
      options: [
        { label: "Nenhuma", value: "none", emoji: "✅" },
        { label: "Ombro", value: "shoulder", emoji: "💔" },
        { label: "Joelho", value: "knee", emoji: "🦵" },
        { label: "Costas", value: "back", emoji: "🪑" },
        { label: "Outra", value: "other", emoji: "❓" },
      ],
    },
    {
      id: "availability",
      question: "Quais dias da semana você consegue treinar?",
      type: "multiple",
      options: [
        { label: "Segunda", value: "Monday", emoji: "📅" },
        { label: "Terça", value: "Tuesday", emoji: "📅" },
        { label: "Quarta", value: "Wednesday", emoji: "📅" },
        { label: "Quinta", value: "Thursday", emoji: "📅" },
        { label: "Sexta", value: "Friday", emoji: "📅" },
        { label: "Sábado", value: "Saturday", emoji: "📅" },
        { label: "Domingo", value: "Sunday", emoji: "📅" },
      ],
    },
    {
      id: "preference",
      question: "Qual é seu tipo de treino preferido?",
      type: "single",
      options: [
        { label: "Força", value: "strength", emoji: "🏋️" },
        { label: "Hipertrofia", value: "hypertrophy", emoji: "💪" },
        { label: "Cardio", value: "cardio", emoji: "🏃" },
        { label: "Misto", value: "mixed", emoji: "🔄" },
      ],
    },
  ]

  const handleAnswer = (value: string | string[]) => {
    const question = questions[currentQuestion]
    setAnswers({
      ...answers,
      [question.id]: value,
    })

    if (question.type === "single") {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      } else {
        setCurrentStep("result")
      }
    }
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setCurrentStep("result")
    }
  }

  const isMultipleSelectionComplete = () => {
    const question = questions[currentQuestion]
    if (question.type === "multiple") {
      const selected = answers[question.id]
      return Array.isArray(selected) && selected.length > 0
    }
    return true
  }

  const startQuiz = () => {
    setCurrentStep("quiz")
    setCurrentQuestion(0)
    setAnswers({})
  }

  if (currentStep === "intro") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">💪</div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Seu Treino Personalizado</h1>
          <p className="text-lg text-slate-600 mb-8">
            Responda um rápido quiz para gerar um plano de treino customizado conforme sua disponibilidade, objetivo e
            nível
          </p>
          <button
            onClick={startQuiz}
            className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold py-4 px-6 rounded-lg transition transform hover:scale-105"
          >
            🚀 Começar Quiz
          </button>
        </div>
      </div>
    )
  }

  if (currentStep === "quiz") {
    const question = questions[currentQuestion]
    const progress = ((currentQuestion + 1) / questions.length) * 100

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="max-w-2xl mx-auto">
          <ProgressBar progress={progress} current={currentQuestion + 1} total={questions.length} />
          <QuestionCard
            question={question}
            selectedAnswer={answers[question.id]}
            onAnswer={handleAnswer}
            onNext={handleNext}
            showNext={question.type === "multiple"}
            isNextDisabled={!isMultipleSelectionComplete()}
          />
        </div>
      </div>
    )
  }

  if (currentStep === "result") {
    return (
      <WorkoutResult
        answers={answers}
        onRestart={() => {
          setCurrentStep("intro")
          setAnswers({})
          setCurrentQuestion(0)
        }}
      />
    )
  }
}

export default QuizContainer
