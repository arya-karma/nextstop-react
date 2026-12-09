import React, { useState } from "react";
import { useStore } from "../store/travelStore";
import { TextInput } from "./ui/TextInput";
import { SelectDropdown } from "./ui/SelectDropdown";

export const BookingForm = ({ destination, existingBooking, onSuccess }) => {
  const { actions } = useStore();
  const [formData, setFormData] = useState({
    travelerName: existingBooking?.travelerName || "",
    email: existingBooking?.email || "",
    guests: existingBooking?.guests || 1,
    date: existingBooking?.date || "",
    tier: existingBooking?.tier || "Standard"
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.travelerName.trim()) {
      errs.travelerName = "Full Name is required.";
    } else if (formData.travelerName.trim().length < 3) {
      errs.travelerName = "Name must be at least 3 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errs.email = "Email address is required.";
    } else if (!emailRegex.test(formData.email)) {
      errs.email = "Please enter a valid email format.";
    }

    if (!formData.date) {
      errs.date = "Check-in travel date is required.";
    }

    if (formData.guests < 1 || formData.guests > 12) {
      errs.guests = "Guests count must be between 1 and 12.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      actions.notify("Please resolve input validation errors.", "warning");
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const cost = (destination?.pricePerNight || 200) * Number(formData.guests);

      if (existingBooking) {
        actions.updateBooking(existingBooking.id, {
          ...formData,
          totalPrice: cost
        });
        actions.notify(`Booking for ${formData.travelerName} updated successfully!`, "success");
      } else {
        const newRecord = {
          id: "bk-" + Math.floor(100 + Math.random() * 900),
          destinationTitle: destination.title,
          ...formData,
          totalPrice: cost,
          status: "Confirmed"
        };
        actions.addBooking(newRecord);
        actions.notify(`Reserved ${destination.title}! Confirmation ID: ${newRecord.id}`, "success");
      }

      setSubmitting(false);
      onSuccess();
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        label="Full Name"
        name="travelerName"
        value={formData.travelerName}
        onChange={handleChange}
        error={errors.travelerName}
        placeholder="Jane Doe"
        required
      />

      <TextInput
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        placeholder="jane@example.com"
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <TextInput
          label="Party Size"
          name="guests"
          type="number"
          min="1"
          max="12"
          value={formData.guests}
          onChange={handleChange}
          error={errors.guests}
          required
        />
        <TextInput
          label="Travel Date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
          error={errors.date}
          required
        />
      </div>

      <SelectDropdown
        label="Experience Package"
        name="tier"
        value={formData.tier}
        options={[
          { value: "Standard", label: "Standard Accommodations" },
          { value: "Deluxe", label: "Deluxe + Breakfast & Airport Shuttle" },
          { value: "Luxury", label: "All-Inclusive VIP Suite + Private Guide" }
        ]}
        onChange={(val) => setFormData((prev) => ({ ...prev, tier: val }))}
      />

      <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between text-sm">
        <span className="text-slate-500">Estimated Total:</span>
        <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
          ${(destination?.pricePerNight || 200) * Number(formData.guests || 1)}
        </span>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onSuccess}
          className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md transition-colors disabled:opacity-50"
        >
          {submitting ? "Processing..." : existingBooking ? "Save Changes" : "Confirm Reservation"}
        </button>
      </div>
    </form>
  );
};