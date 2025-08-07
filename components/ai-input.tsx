"use client"

import { Globe, Paperclip, Plus, Send, StopCircle } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface UseAutoResizeTextareaProps {
  minHeight: number
  maxHeight?: number
}

function useAutoResizeTextarea({
  minHeight,
  maxHeight,
}: UseAutoResizeTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current
      if (!textarea) return

      if (reset) {
        textarea.style.height = `${minHeight}px`
        return
      }

      textarea.style.height = `${minHeight}px`
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)
      )

      textarea.style.height = `${newHeight}px`
    },
    [minHeight, maxHeight]
  )

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = `${minHeight}px`
    }
  }, [minHeight])

  useEffect(() => {
    const handleResize = () => adjustHeight()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [adjustHeight])

  return { textareaRef, adjustHeight }
}

const MIN_HEIGHT = 48
const MAX_HEIGHT = 164

const AnimatedPlaceholder = ({ showSearch }: { showSearch: boolean }) => (
  <AnimatePresence mode="wait">
    <motion.p
      key={showSearch ? "search" : "ask"}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      transition={{ duration: 0.1 }}
      className="pointer-events-none w-[250px] text-sm absolute text-black/70 dark:text-white/70"
    >
      {showSearch ? "Search the web for information..." : "Ask anything to see step-by-step AI responses..."}
    </motion.p>
  </AnimatePresence>
)

interface AiInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onStop?: () => void
  onFileSelect?: (file: File) => void
  isLoading?: boolean
  disabled?: boolean
}


export default function AiInput({ 
  value, 
  onChange, 
  onSubmit, 
  onStop,
  onFileSelect,
  isLoading = false, 
  disabled = false 
}: AiInputProps) {
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: MIN_HEIGHT,
    maxHeight: MAX_HEIGHT,
  })
  const [showSearch, setShowSearch] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = () => {
    if (value.trim() && !disabled) {
      onSubmit()
      adjustHeight(true)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      onFileSelect?.(file)
    }
  }

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImagePreview(null)
  }

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  return (
    <div className="sticky bottom-0 w-full py-4">
      <div className="relative max-w-3xl border rounded-[22px] border-gray-200 bg-white/80 backdrop-blur-sm p-1 w-full mx-auto shadow-lg">
        {/* File preview above input */}
        {imagePreview && (
          <div className="flex items-center gap-3 mb-3 px-4 pt-4">
            <div className="relative w-16 h-16 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
              <Image
                className="w-full h-full object-cover object-center"
                src={imagePreview}
                fill
                sizes="64px"
                alt="Selected file preview"
              />
              <button
                onClick={handleRemoveFile}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white shadow-md rounded-full hover:bg-red-600 transition-colors flex items-center justify-center"
                title="Poista liite"
              >
                <Plus className="w-3 h-3 rotate-45" />
              </button>
            </div>
            <span className="text-xs text-gray-700 truncate max-w-[120px]">Liitetty tiedosto</span>
          </div>
        )}
        <div className="relative rounded-2xl border border-gray-100 bg-gray-50/50 flex flex-col">
          <div
            className="overflow-y-auto"
            style={{ maxHeight: `${MAX_HEIGHT}px` }}
          >
            <div className="relative">
              <Textarea
                value={value}
                placeholder=""
                className="w-full rounded-2xl rounded-b-none px-4 py-3 bg-transparent border-none resize-none focus-visible:ring-0 leading-[1.2] text-gray-900"
                ref={textareaRef}
                disabled={disabled}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit()
                  }
                }}
                onChange={(e) => {
                  onChange(e.target.value)
                  adjustHeight()
                }}
              />
              {!value && (
                <div className="absolute left-4 top-3">
                  <AnimatedPlaceholder showSearch={showSearch} />
                </div>
              )}
            </div>
          </div>

          <div className="h-12 bg-transparent rounded-b-xl">
            <div className="absolute left-3 bottom-3 flex items-center gap-2">
              <label
                className={cn(
                  "cursor-pointer relative rounded-full p-2 transition-colors",
                  imagePreview
                    ? "bg-blue-500/15 border border-blue-500 text-blue-600"
                    : "bg-gray-100 text-gray-500 hover:text-gray-700 hover:bg-gray-200"
                )}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                  disabled={disabled}
                />
                <Paperclip className="w-4 h-4" />
              </label>

              <button
                type="button"
                onClick={() => setShowSearch(!showSearch)}
                disabled={disabled}
                className={cn(
                  "rounded-full transition-all flex items-center gap-2 px-2 py-1.5 border h-8",
                  showSearch
                    ? "bg-blue-500/15 border-blue-500 text-blue-600"
                    : "bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-200",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                  <motion.div
                    animate={{
                      rotate: showSearch ? 180 : 0,
                      scale: showSearch ? 1.1 : 1,
                    }}
                    whileHover={{
                      rotate: showSearch ? 180 : 15,
                      scale: 1.1,
                      transition: {
                        type: "spring",
                        stiffness: 300,
                        damping: 10,
                      },
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 25,
                    }}
                  >
                    <Globe
                      className={cn(
                        "w-4 h-4",
                        showSearch ? "text-blue-600" : "text-inherit"
                      )}
                    />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {showSearch && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{
                        width: "auto",
                        opacity: 1,
                      }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs overflow-hidden whitespace-nowrap text-blue-600 flex-shrink-0"
                    >
                      Research
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            <div className="absolute right-3 bottom-3">
              {isLoading ? (
                <button
                  type="button"
                  onClick={onStop}
                  className="rounded-full p-2 bg-red-500/15 text-red-600 hover:bg-red-500/25 transition-colors"
                >
                  <StopCircle className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!value.trim() || disabled}
                  className={cn(
                    "rounded-full p-2 transition-colors",
                    value.trim() && !disabled
                      ? "bg-blue-500/15 text-blue-600 hover:bg-blue-500/25"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  )}
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="text-xs text-center text-gray-500 mt-3">
          AI Step Messages Demo - Real-time Progress Updates
        </div>
      </div>
    </div>
  )
}