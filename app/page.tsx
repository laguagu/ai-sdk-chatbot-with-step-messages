"use client";

import AiInput from "@/components/ai-input";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  FileText,
  Lightbulb,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Simple hook for file handling
function useFileUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return { selectedFile, handleFileSelect, clearFile };
}

// Modern message component with better styling
function MessageDisplay({ message }: { message: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mb-8 group"
    >
      <div
        className={`flex gap-4 ${
          message.role === "user" ? "justify-end" : "justify-start"
        }`}
      >
        {message.role === "assistant" && (
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 flex items-center justify-center text-white text-sm font-bold shadow-lg">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        )}

        <div className="flex flex-col max-w-2xl flex-1">
          <div
            className={`rounded-2xl px-5 py-4 shadow-sm ${
              message.role === "user"
                ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white ml-auto shadow-blue-200"
                : "bg-white border border-gray-200 text-gray-900 shadow-gray-100"
            }`}
          >
            {message.parts?.map((part: any, index: number) => (
              <div key={index}>
                {part.type === "text" && (
                  <div
                    className={`prose prose-sm ${
                      message.role === "user" ? "prose-invert" : "prose-gray"
                    } max-w-none`}
                  >
                    <Markdown>{part.text}</Markdown>
                  </div>
                )}

                {/* Enhanced reasoning display */}
                {part.type === "reasoning" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                    className="my-3 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl border border-amber-200"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
                        💭
                      </div>
                      <span className="text-sm font-semibold text-amber-800">
                        Ajatusprosessi
                      </span>
                    </div>
                    <div className="text-sm text-amber-700 leading-relaxed pl-8">
                      {part.reasoning}
                    </div>
                  </motion.div>
                )}

                {/* Enhanced tool streaming states */}
                {part.type?.startsWith("tool-") && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="relative">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          {part.type === "tool-deepResearch" ? (
                            <Search className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Search className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                        {part.state !== "output-available" && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-blue-900">
                          {part.type === "tool-deepResearch"
                            ? "Syvä tutkimus"
                            : "Verkkohaku"}
                        </span>
                        <div className="text-xs text-blue-600">
                          {part.state === "input-streaming" &&
                            "Valmistellaan hakukyselyä..."}
                          {part.state === "input-available" &&
                            "Aloitetaan haku"}
                          {part.state === "output-available" && "Valmis"}
                        </div>
                      </div>
                    </div>

                    {part.state === "input-available" && (
                      <div className="mb-3 p-3 bg-white rounded-lg border border-blue-100">
                        <div className="text-sm font-medium text-blue-800 mb-1">
                          Hakukysely:
                        </div>
                        <div className="text-sm text-blue-700">
                          "{part.input?.query}"
                        </div>
                      </div>
                    )}

                    {part.state === "output-available" && part.output && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                        className="mt-3"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            ✓
                          </div>
                          <span className="text-sm font-semibold text-green-800">
                            Tutkimus valmis
                          </span>
                        </div>
                        {part.output.report && (
                          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-semibold text-gray-900 mb-3">
                              {part.output.report.title}
                            </h4>
                            <div className="prose prose-sm prose-gray max-w-none">
                              <Markdown>{part.output.report.report}</Markdown>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            ))}
          </div>

          {/* Timestamp and role indicator */}
          <div
            className={`flex items-center gap-2 mt-2 text-xs text-gray-500 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <>
                <Sparkles className="w-3 h-3" />
                <span>AI Assistant</span>
              </>
            )}
            {message.role === "user" && (
              <>
                <span>Sinä</span>
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              </>
            )}
            <span>
              {new Date().toLocaleTimeString("fi-FI", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>

        {message.role === "user" && (
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-600 to-gray-700 flex items-center justify-center text-white text-sm font-bold shadow-lg">
              S
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Welcome screen component with smaller suggestions
function WelcomeScreen({
  onSuggestionClick,
}: {
  onSuggestionClick: (suggestion: string) => void;
}) {
  const suggestions = [
    {
      icon: <Search className="w-4 h-4" />,
      title: "Tutki tekoälyn trendejä",
      description: "Analysoi markkinoita",
    },
    {
      icon: <Lightbulb className="w-4 h-4" />,
      title: "Selitä koneoppimista",
      description: "AI:n perusteet",
    },
    {
      icon: <FileText className="w-4 h-4" />,
      title: "Luo suunnitelma",
      description: "Strateginen kehitys",
    },
    {
      icon: <TrendingUp className="w-4 h-4" />,
      title: "Analysoi markkinoita",
      description: "Kasvumahdollisuudet",
    },
  ];

  return (
    <div className="flex flex-col items-center px-4 md:pt-28 pb-4">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 mb-3">
          <Sparkles className="w-7 h-7 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">AI Step Messages</h1>
        </div>
        <p className="text-gray-600 text-base max-w-xl">
          Reaaliaikainen tekoäly, joka näyttää ajatusprosessinsa
        </p>
      </div>

      {/* Suggestions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl w-full">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            onClick={() => onSuggestionClick(suggestion.title)}
            className="group p-4 text-left border border-gray-200 bg-white rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
          >
            <div className="flex flex-col gap-2">
              <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors w-fit">
                <div className="text-blue-600">{suggestion.icon}</div>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-gray-900 mb-1 group-hover:text-blue-700 transition-colors">
                  {suggestion.title}
                </h3>
                <p className="text-xs text-gray-600">
                  {suggestion.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Chat() {
  const [input, setInput] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { selectedFile, handleFileSelect, clearFile } = useFileUpload();

  const { messages, sendMessage, error, status, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
    onFinish: (message) => {
      console.log("Message finished:", message);
      clearFile(); // Clear file after sending
    },
    onError: (error) => {
      console.error("Chat error:", error);
    },
  });

  const isLoading = status === "streaming" || status === "submitted";
  const hasMessages = messages.length > 0;

  // Smooth scroll to bottom
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end' 
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  const handleSubmit = () => {
    if (input.trim() && status === "ready") {
      if (selectedFile) {
        console.log("File to send:", selectedFile);
      }
      sendMessage({ text: input });
      setInput("");
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Radial gradient background */}
      <div
        className={cn(
          "absolute inset-0 w-full h-full -z-10 bg-white"
        )}
        style={{
          background:
            "radial-gradient(125% 125% at 50% 10%, #fff 40%, #63e 100%)",
        }}
        aria-hidden="true"
      />
      
      <div className="relative flex flex-col h-full max-w-4xl mx-auto w-full">
        {/* Messages Container with custom scrollbar */}
        <div 
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-8 scrollbar-custom"
        >
          {!hasMessages ? (
            <WelcomeScreen onSuggestionClick={handleSuggestionClick} />
          ) : (
            <div className="max-w-2xl mx-auto">
              {messages.map((message) => (
                <MessageDisplay key={message.id} message={message} />
              ))}

              {isLoading && (
                <div className="flex justify-center py-4">
                  <div className="flex items-center gap-2 text-blue-600">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <span className="ml-2 text-sm">
                      {status === "submitted"
                        ? "Lähetetään..."
                        : "Ajattelen..."}
                    </span>
                  </div>
                </div>
              )}
              
              {/* Scroll anchor */}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto w-full px-4">
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <strong>Virhe:</strong> {error.message}
            </div>
          </div>
        )}

        {/* Animated Input Form */}
        <AnimatePresence mode="wait">
          {!hasMessages ? (
            // Center position when no messages
            <motion.div
              key="center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-4"
            >
              <AiInput
                value={input}
                onChange={setInput}
                onSubmit={handleSubmit}
                onStop={stop}
                onFileSelect={handleFileSelect}
                isLoading={isLoading}
                disabled={status !== "ready"}
              />
            </motion.div>
          ) : (
            // Bottom position when messages exist
            <motion.div
              key="bottom"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                type: "spring",
                stiffness: 260,
                damping: 20
              }}
              className="flex-shrink-0 px-4 pb-4 pt-2"
            >
              <AiInput
                value={input}
                onChange={setInput}
                onSubmit={handleSubmit}
                onStop={stop}
                onFileSelect={handleFileSelect}
                isLoading={isLoading}
                disabled={status !== "ready"}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>


    </div>
  );
}