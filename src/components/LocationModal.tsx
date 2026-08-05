import { useState } from "react";
import { MapPin, Zap } from "lucide-react";
import Modal from "./Modal";

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveLocation: (loc: string) => void;
  onRequestLocation: () => void;
}

const LocationModal = ({
  isOpen,
  onClose,
  onSaveLocation,
  onRequestLocation,
}: LocationModalProps) => {
  const [input, setInput] = useState("");

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4 text-zinc-900 dark:text-white">
          Set Location Manually
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">
          If automatic location detection isn't working, you can enter your city
          and state manually to get relevant recommendations.
        </p>
        <div className="space-y-4">
          <div className="relative">
            <MapPin
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
              size={18}
            />
            <input
              type="text"
              placeholder="e.g., New York, NY"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 transition-all text-zinc-900 dark:text-white"
              onKeyDown={(e) => {
                if (e.key === "Enter" && input) {
                  onSaveLocation(input);
                  onClose();
                }
              }}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (input) {
                  onSaveLocation(input);
                  onClose();
                }
              }}
              className="flex-1 py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all shadow-lg shadow-zinc-200 dark:shadow-white/10"
            >
              Save Location
            </button>
            <button
              onClick={onRequestLocation}
              className="px-6 py-4 border border-zinc-100 dark:border-zinc-700 rounded-2xl font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center gap-2 text-zinc-900 dark:text-white"
            >
              <Zap size={18} className="text-amber-500" /> Auto-Detect
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default LocationModal;
