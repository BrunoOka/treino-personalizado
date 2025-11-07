"use client"

interface ProgressBarProps {
  progress: number
  current: number
  total: number
}

const ProgressBar = ({ progress, current, total }: ProgressBarProps) => {
  return (
    <div className="mt-8 mb-8">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-slate-700">
          Pergunta {current} de {total}
        </span>
        <span className="text-sm font-semibold text-slate-700">{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
        <div
          className="bg-gradient-to-r from-rose-500 to-pink-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
