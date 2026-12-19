import { Loader2, X, Send } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { SAMPLE_QUESTIONS } from "../constants";
import Modal from "./Modal";
import type { Recommendation } from "../services/gemini";
import logoIcon from "../assets/logo-icon.png";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatTarget: Recommendation | null;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  isChatLoading: boolean;
  onSendMessage: () => void;
}

const ChatModal = ({
  isOpen,
  onClose,
  chatTarget,
  chatMessages,
  chatInput,
  setChatInput,
  isChatLoading,
  onSendMessage,
}: ChatModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} zIndex={80}>
      <div className="flex flex-col h-[600px] max-h-[80vh] bg-transparent overflow-hidden">
        {/* Chat Header */}
        <div className="p-6 border-b border-white/10 dark:border-zinc-800/50 flex items-center justify-between bg-white/20 dark:bg-zinc-900/40 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <img src={logoIcon} alt="Electa Logo" className="h-12 w-auto drop-shadow-md" />
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                About {chatTarget?.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatMessages.length === 0 && (
            <div className="py-4">
              <p className="text-sm font-bold text-zinc-900 dark:text-white mb-4 px-2">
                Suggested Questions
              </p>
              <div className="grid grid-cols-1 gap-2">
                {(
                  SAMPLE_QUESTIONS[
                    (chatTarget?.category || "default").toLowerCase()
                  ] || SAMPLE_QUESTIONS.default
                ).map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => setChatInput(q)}
                    className="text-left px-4 py-3 text-xs bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700/50 rounded-xl hover:border-rose-300 dark:hover:border-rose-500/50 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-all text-zinc-600 dark:text-zinc-400 font-medium"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {chatMessages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex",
                msg.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3 text-sm font-medium leading-relaxed shadow-sm",
                  msg.role === "user"
                    ? "bg-rose-500/80 backdrop-blur-md text-white rounded-tr-none shadow-lg shadow-rose-500/20"
                    : "bg-white/40 dark:bg-zinc-800/40 backdrop-blur-md text-zinc-800 dark:text-zinc-200 rounded-tl-none border border-white/20 dark:border-zinc-700/30",
                )}
              >
                {msg.role === "assistant" ? (
                  <div className="whitespace-pre-wrap break-words">
                    {msg.content
                      .split(/(\[.*?\]\(.*?\))/g)
                      .map((part, index) => {
                        const match = part.match(/\[(.*?)\]\((.*?)\)/);
                        if (match) {
                          return (
                            <a
                              key={index}
                              href={match[2]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-rose-600 dark:text-rose-400 font-bold underline hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                            >
                              {match[1]}
                            </a>
                          );
                        }
                        return part;
                      })}
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </motion.div>
          ))}
          {isChatLoading && (
            <div className="flex justify-start">
              <div className="bg-zinc-100 dark:bg-zinc-800 rounded-2xl rounded-tl-none px-4 py-3 text-sm border border-zinc-200/50 dark:border-zinc-700/50 shadow-sm">
                <Loader2 size={16} className="animate-spin text-zinc-400" />
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/30 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask a question..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSendMessage()}
              disabled={isChatLoading}
              className="flex-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 disabled:opacity-50 dark:text-white"
            />
            <button
              onClick={onSendMessage}
              disabled={isChatLoading || !chatInput.trim()}
              className="p-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl transition-all shadow-lg shadow-rose-200 dark:shadow-rose-900/20 disabled:opacity-50 disabled:grayscale"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ChatModal;
