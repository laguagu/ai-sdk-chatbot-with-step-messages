"use client";

import AiInput from "@/components/ai-input";
import { Markdown } from "@/components/markdown";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";

// Simple message component for better step message display
function MessageDisplay({ message }: { message: any }) {
  return (
    <div className="mb-6 group">
      <div className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
        {message.role === 'assistant' && (
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
            AI
          </div>
        )}
        
        <div className="flex flex-col max-w-3xl">
          <div className={`rounded-2xl px-4 py-3 ${
            message.role === 'user' 
              ? 'bg-blue-600 text-white ml-auto' 
              : 'bg-gray-100 text-gray-900'
          }`}>
            {message.parts?.map((part: any, index: number) => (
              <div key={index}>
                {part.type === 'text' && (
                  <div className={message.role === 'user' ? 'text-white' : 'text-gray-900'}>
                    <Markdown>{part.text}</Markdown>
                  </div>
                )}
                
                {/* Reasoning display */}
                {part.type === 'reasoning' && (
                  <div className="my-2 p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                    <div className="text-sm font-medium text-yellow-700 mb-1">💭 Ajattelen...</div>
                    <div className="text-sm text-yellow-600 italic">{part.reasoning}</div>
                  </div>
                )}
                
                {/* Tool streaming states */}
                {part.type?.startsWith('tool-') && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-blue-700">
                        {part.type === 'tool-deepResearch' ? '🔍 Deep Research' : '🌐 Web Search'}
                      </span>
                    </div>
                    
                    {part.state === 'input-streaming' && (
                      <div className="text-sm text-blue-600">
                        Preparing research query...
                      </div>
                    )}
                    
                    {part.state === 'input-available' && (
                      <div className="text-sm text-blue-600">
                        🚀 Starting research: "{part.input?.query}"
                      </div>
                    )}
                    
                    {part.state === 'output-available' && part.output && (
                      <div className="mt-3">
                        <div className="text-sm font-medium text-green-700 mb-2">
                          ✅ Research Complete
                        </div>
                        {part.output.report && (
                          <div className="bg-white p-3 rounded border">
                            <h4 className="font-semibold mb-2">{part.output.report.title}</h4>
                            <div>
                              <Markdown>{part.output.report.report}</Markdown>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {message.role === 'assistant' && (
            <div className="text-xs text-gray-500 mt-1 ml-2">
              AI Assistant
            </div>
          )}
        </div>

        {message.role === 'user' && (
          <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-sm font-semibold">
            U
          </div>
        )}
      </div>
    </div>
  );
}

export default function Chat() {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { 
    messages, 
    sendMessage, 
    error, 
    status,
    stop 
  } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat'
    }),
    onFinish: (message) => {
      console.log('Message finished:', message);
    },
    onError: (error) => {
      console.error('Chat error:', error);
    }
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800 mb-2">
            AI Step Messages Demo
          </h1>
          <p className="text-gray-600 text-lg">
            Demonstrating real-time step messages and progress updates in AI chat responses
          </p>
        </div>

        {/* Messages */}
        <div className="min-h-[400px] max-h-[600px] overflow-y-auto mb-6 px-2">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-4">
                Welcome to the AI Step Messages Demo! 
              </div>
              <div className="text-gray-400">
                Ask anything to see real-time progress updates and step-by-step AI responses.
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {[
                  "Research artificial intelligence trends",
                  "Explain machine learning concepts",  
                  "Create a business plan outline",
                  "Analyze market opportunities"
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(suggestion)}
                    className="text-sm bg-blue-100 text-blue-700 px-3 py-2 rounded-full hover:bg-blue-200 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {messages.map((message) => (
            <MessageDisplay key={message.id} message={message} />
          ))}

          {isLoading && (
            <div className="flex justify-center py-4">
              <div className="flex items-center gap-2 text-blue-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                <span className="ml-2 text-sm">
                  {status === 'submitted' ? 'Sending...' : 'Thinking...'}
                </span>
              </div>
            </div>
          )}
          
          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <strong>Error:</strong> {error.message}
          </div>
        )}

        {/* Input Form */}
        <AiInput
          value={input}
          onChange={setInput}
          onSubmit={() => {
            if (input.trim() && status === 'ready') {
              sendMessage({ text: input });
              setInput("");
            }
          }}
          onStop={stop}
          isLoading={isLoading}
          disabled={status !== 'ready'}
        />
      </div>
    </div>
  );
}
