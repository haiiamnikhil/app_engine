import React, { useState } from "react";
import { X, AppWindow } from "lucide-react";

interface NewApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  ownerId: string;
}

import { appService } from "../services/appService";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

const NewApplicationModal: React.FC<NewApplicationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  ownerId,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [type, setType] = useState("application");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setCouponCode("");
    setType("application");
    setError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!ownerId) {
      setError("User session invalid. Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        name,
        description,
        owner_id: ownerId,
        price: parseFloat(price) || 0,
        coupon_code: couponCode || null,
        type,
      };
      await appService.createApplication(payload);

      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Application creation error:", err);
      const errorMessage =
        err.response?.data?.detail ||
        err.message ||
        "Failed to create application";
      setError(
        Array.isArray(errorMessage)
          ? JSON.stringify(errorMessage, null, 2)
          : errorMessage
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="bg-white dark:bg-[#1a1d2d] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-gray-100 dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/5">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Create New Application
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 rounded-lg border border-red-100 dark:border-red-500/20">
              {error}
            </div>
          )}

          <Input
            id="name"
            label="Application Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Payment Service"
            required
            icon={<AppWindow className="h-5 w-5 text-indigo-500" />}
          />

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input block w-full rounded-xl border-gray-200 dark:border-white/10 bg-white/50 dark:bg-black/20 backdrop-blur-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 py-2.5 px-4 sm:text-sm transition-all duration-300 h-24 resize-none"
              placeholder="Brief description of your application..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="glass-input block w-full rounded-xl border-gray-200 dark:border-white/10 bg-white/50 dark:bg-black/20 backdrop-blur-sm text-gray-900 dark:text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 py-2.5 px-4 sm:text-sm transition-all duration-300"
              >
                <option value="application">Application</option>
                <option value="module">Module</option>
              </select>
            </div>
            <Input
              id="price"
              label="Price ($)"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <Input
            id="coupon_code"
            label="Coupon Code (Optional)"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="e.g., LAUNCH50"
          />

          <div className="flex justify-end space-x-3 pt-2">
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Create Application
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewApplicationModal;
