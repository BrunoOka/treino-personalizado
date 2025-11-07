"use client"

interface Option {
  label: string
  value: string
  emoji: string
}

interface QuestionCardProps {
  question: {
    id: string
    question: string
    type: string
    options: Option[]
  }
  selectedAnswer: string | string[]
  onAnswer: (value: string | string[]) => void
  onNext?: () => void
  showNext?: boolean
  isNextDisabled?: boolean
}

const QuestionCard = ({ question, selectedAnswer, onAnswer, onNext, showNext, isNextDisabled }: QuestionCardProps) => {
  const handleOptionClick = (value: string) => {
    if (question.type === "single") {
      onAnswer(value)
    } else if (question.type === "multiple") {
      const currentSelected = Array.isArray(selectedAnswer) ? selectedAnswer : []
      if (currentSelected.includes(value)) {
        onAnswer(currentSelected.filter((v) => v !== value))
      } else {
        onAnswer([...currentSelected, value])
      }
    }
  }

  const getSelectedDays = () => {
    if (Array.isArray(selectedAnswer)) {
      return selectedAnswer.join(", ")
    }
    return ""
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 bg-white rounded-2xl shadow-lg p-8">
      <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">{question.question}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {question.options.map((option) => {
          const isSelected =
            question.type === "single"
              ? selectedAnswer === option.value
              : Array.isArray(selectedAnswer) && selectedAnswer.includes(option.value)

          return (
            <button
              key={option.value}
              onClick={() => handleOptionClick(option.value)}
              className={`p-4 rounded-lg border-2 transition transform hover:scale-105 ${
                isSelected ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-slate-50 hover:border-slate-300"
              }`}
            >
              <div className="text-3xl mb-2">{option.emoji}</div>
              <div className={`font-semibold ${isSelected ? "text-rose-600" : "text-slate-700"}`}>{option.label}</div>
              {question.type === "multiple" && <div className="mt-2 text-sm">{isSelected ? "✓" : "○"}</div>}
            </button>
          )
        })}
      </div>

      {question.type === "multiple" && selectedAnswer && getSelectedDays() && (
        <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-700">
            <strong>Dias selecionados:</strong> {getSelectedDays()}
          </p>
        </div>
      )}

      {showNext && (
        <button
          onClick={onNext}
          disabled={isNextDisabled}
          className={`w-full py-3 px-6 rounded-lg font-bold transition ${
            isNextDisabled
              ? "bg-slate-300 text-slate-600 cursor-not-allowed"
              : "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white"
          }`}
        >
          Próximo
        </button>
      )}
    </div>
  )
}

export default QuestionCard
