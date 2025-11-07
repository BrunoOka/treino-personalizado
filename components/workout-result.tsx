"use client"

import { useState, useEffect } from "react"
import { workoutsDatabase } from "@/lib/workouts-data"

interface WorkoutResultProps {
  answers: { [key: string]: string | string[] }
  onRestart: () => void
}

interface Exercise {
  name: string
  series: number
  reps: string
  rest: string
  notes?: string
}

interface WorkoutDay {
  dayName: string
  focus?: string
  exercises: Exercise[]
}

const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const dayNames: { [key: string]: string } = {
  Monday: "Segunda",
  Tuesday: "Terça",
  Wednesday: "Quarta",
  Thursday: "Quinta",
  Friday: "Sexta",
  Saturday: "Sábado",
  Sunday: "Domingo",
}

const WorkoutResult = ({ answers, onRestart }: WorkoutResultProps) => {
  const [workout, setWorkout] = useState<any>(null)
  const gender = (answers.gender as string) || "male"
  const level = (answers.experience as string) || "beginner"
  const goal = (answers.goal as string) || "weightLoss"
  const availableDays = (answers.availability as string[]) || []
  const restriction = (answers.restriction as string) || "none"

  useEffect(() => {
    const generateWorkout = () => {
      const selectedDays = workoutsDatabase[gender as keyof typeof workoutsDatabase]?.[level]?.[goal]

      if (!selectedDays || selectedDays.length === 0) {
        setWorkout({
          workoutName: "Treino Personalizado",
          description: "Seu treino customizado",
          days: [],
          tips: "Mantenha consistência e progressão!",
        })
        return
      }

      // Create a 7-day week structure with available days filled with workouts
      const weekWorkout = dayOrder.map((dayEnglish) => {
        const dayPortuguese = dayNames[dayEnglish]

        // Check if this day is selected by user
        const isAvailable = availableDays.includes(dayEnglish)

        if (!isAvailable) {
          // Rest day
          return {
            dayName: dayPortuguese,
            exercises: [],
          }
        }

        // Find the corresponding workout day
        const dayIndex = dayOrder.indexOf(dayEnglish)
        const workoutDay = selectedDays[dayIndex]

        if (workoutDay && workoutDay.exercises && workoutDay.exercises.length > 0) {
          return workoutDay
        }

        // If no workout for this day, mark as rest
        return {
          dayName: dayPortuguese,
          exercises: [],
        }
      })

      setWorkout({
        workoutName: gender === "female" ? "Treino Feminino Periodizado" : "Treino Masculino Estruturado",
        description:
          gender === "female"
            ? "Treino com foco em pernas, glúteos e hipertrofia com periodização"
            : "Treino estruturado com periodização para máximo ganho",
        days: weekWorkout,
        tips:
          gender === "female"
            ? "Foque em pernas, glúteos e posterior. Mantenha boa hidratação! Adapte conforme seu ciclo hormonal."
            : "Progrida as cargas a cada 2 semanas. Durma bem para recuperação! Mantenha consistência.",
      })
    }

    generateWorkout()
  }, [gender, level, goal, availableDays])

  const generatePDF = async () => {
    try {
      const { jsPDF } = await import("jspdf")

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      let yPosition = 20

      // Header
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(24)
      pdf.setTextColor(15, 23, 42)
      pdf.text("Seu Treino Personalizado", pageWidth / 2, yPosition, { align: "center" })

      yPosition += 15
      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(12)
      pdf.setTextColor(71, 85, 105)
      pdf.text(workout?.workoutName || "Treino Personalizado", pageWidth / 2, yPosition, { align: "center" })

      // General Info Section
      yPosition += 20
      pdf.setFillColor(241, 245, 249)
      pdf.rect(15, yPosition - 5, pageWidth - 30, 35, "F")

      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(12)
      pdf.setTextColor(15, 23, 42)
      pdf.text("Informações", 20, yPosition + 2)

      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(10)
      pdf.setTextColor(51, 65, 85)

      yPosition += 8
      pdf.text(`Gênero: ${gender === "female" ? "Feminino" : "Masculino"}`, 20, yPosition)
      yPosition += 6
      pdf.text(
        `Objetivo: ${goal === "muscleGain" ? "Ganho de Massa" : goal === "weightLoss" ? "Perda de Peso" : goal}`,
        20,
        yPosition,
      )
      yPosition += 6
      pdf.text(
        `Nível: ${level === "beginner" ? "Iniciante" : level === "intermediate" ? "Intermediário" : level}`,
        20,
        yPosition,
      )
      yPosition += 6
      pdf.text(`Dias de treino: ${availableDays.map((d) => dayNames[d]).join(", ")}`, 20, yPosition)

      yPosition += 15

      // Tips Section
      pdf.setFillColor(240, 253, 244)
      pdf.rect(15, yPosition - 5, pageWidth - 30, 20, "F")

      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(11)
      pdf.setTextColor(15, 23, 42)
      pdf.text("Dicas Importantes", 20, yPosition + 2)

      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(9)
      pdf.setTextColor(21, 128, 61)

      yPosition += 8
      const tips = workout?.tips || "Mantenha consistência!"
      const tipsLines = pdf.splitTextToSize(tips, pageWidth - 40)
      pdf.text(tipsLines, 20, yPosition)

      yPosition += 15

      // Workout Days Section
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(14)
      pdf.setTextColor(15, 23, 42)
      pdf.text("Plano Semanal", 20, yPosition)

      yPosition += 10

      // Iterate through workout days
      workout?.days?.forEach((day: WorkoutDay, dayIndex: number) => {
        // Check if page needs refresh
        if (yPosition > pageHeight - 50) {
          pdf.addPage()
          yPosition = 20
        }

        // Day header
        if (day.exercises.length > 0) {
          pdf.setFillColor(245, 245, 245)
          pdf.rect(15, yPosition - 3, pageWidth - 30, 8, "F")

          pdf.setFont("helvetica", "bold")
          pdf.setFontSize(11)
          pdf.setTextColor(15, 23, 42)
          pdf.text(`${day.dayName}${day.focus ? ` - ${day.focus}` : ""}`, 20, yPosition + 3)

          yPosition += 10

          // Exercises
          day.exercises.forEach((exercise) => {
            if (yPosition > pageHeight - 20) {
              pdf.addPage()
              yPosition = 20
            }

            pdf.setFont("helvetica", "bold")
            pdf.setFontSize(10)
            pdf.setTextColor(51, 65, 85)
            pdf.text(`• ${exercise.name}`, 25, yPosition)

            yPosition += 5
            pdf.setFont("helvetica", "normal")
            pdf.setFontSize(9)
            pdf.setTextColor(100, 116, 139)
            pdf.text(`${exercise.series}x${exercise.reps} | Descanso: ${exercise.rest}`, 30, yPosition)

            if (exercise.notes) {
              yPosition += 4
              const noteLines = pdf.splitTextToSize(`Nota: ${exercise.notes}`, pageWidth - 40)
              pdf.text(noteLines, 30, yPosition)
              yPosition += 4
            } else {
              yPosition += 4
            }
          })

          yPosition += 3
        } else {
          // Rest day
          pdf.setFillColor(225, 232, 239)
          pdf.rect(15, yPosition - 3, pageWidth - 30, 8, "F")

          pdf.setFont("helvetica", "bold")
          pdf.setFontSize(11)
          pdf.setTextColor(30, 58, 138)
          pdf.text(`${day.dayName} - DESCANSO`, 20, yPosition + 3)

          yPosition += 10
        }
      })

      // Footer
      yPosition = pageHeight - 10
      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(8)
      pdf.setTextColor(100, 116, 139)
      pdf.text(
        `Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
        pageWidth / 2,
        yPosition,
        {
          align: "center",
        },
      )

      pdf.save(`Treino-Personalizado-${new Date().toISOString().split("T")[0]}.pdf`)
    } catch (error) {
      console.error("Erro ao gerar PDF:", error)
      alert("Erro ao gerar PDF. Tente novamente.")
    }
  }

  if (!workout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-slate-600">Gerando seu treino...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">{workout.workoutName}</h1>
          <p className="text-lg text-slate-600 mb-6">{workout.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-rose-50 rounded-lg border border-rose-200">
              <p className="text-sm text-slate-600">
                <strong>Tipo de Treino:</strong>
              </p>
              <p className="text-lg text-rose-600 font-semibold">{workout.workoutName}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-slate-600">
                <strong>Dias de Treino:</strong>
              </p>
              <p className="text-lg text-blue-600 font-semibold">{availableDays.length}x por semana</p>
              <p className="text-xs text-blue-500 mt-1">{availableDays.map((d) => dayNames[d]).join(", ")}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-slate-600">
                <strong>Dicas:</strong>
              </p>
              <p className="text-sm text-green-700">{workout.tips}</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Semana de Treino</h2>
            {workout.days && workout.days.length > 0 ? (
              workout.days.map((day: WorkoutDay, index: number) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    day.exercises && day.exercises.length > 0
                      ? "bg-slate-50 border-l-rose-500"
                      : "bg-blue-50 border-l-blue-500"
                  }`}
                >
                  <h3 className="font-bold text-lg mb-2">
                    {day.dayName}
                    {day.focus && <span className="text-sm text-slate-600"> - {day.focus}</span>}
                  </h3>
                  {day.exercises && day.exercises.length > 0 ? (
                    <ul className="space-y-2">
                      {day.exercises.map((exercise, exIndex) => (
                        <li key={exIndex} className="text-sm text-slate-700">
                          <strong>{exercise.name}</strong> - {exercise.series}x{exercise.reps} (Descanso:{" "}
                          {exercise.rest})
                          {exercise.notes && <p className="text-xs text-slate-600 mt-1">Nota: {exercise.notes}</p>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-blue-700 font-semibold">Dia de Descanso</p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-slate-600">Nenhum dia de treino disponível</p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={generatePDF}
              className="flex-1 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transition"
            >
              Salvar Plano em PDF
            </button>
            <button
              onClick={onRestart}
              className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold py-3 px-6 rounded-lg transition"
            >
              Fazer Quiz Novamente
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorkoutResult
