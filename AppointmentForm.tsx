import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Database } from "@/integrations/supabase/types";
import { z } from "zod";

type Doctor = Database["public"]["Tables"]["doctors"]["Row"];

interface AppointmentFormProps {
  doctor: Doctor;
  onClose: () => void;
}

const appointmentSchema = z.object({
  patient_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name too long"),
  patient_email: z.string().trim().email("Invalid email address").max(255, "Email too long"),
  patient_phone: z.string().trim().regex(/^[+]?[0-9\s\-()]{10,}$/, "Invalid phone number"),
  appointment_date: z.string().min(1, "Date is required"),
  appointment_time: z.string().min(1, "Time is required"),
  reason: z.string().trim().max(500, "Reason too long").optional(),
});

export const AppointmentForm = ({ doctor, onClose }: AppointmentFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    patient_name: "",
    patient_email: "",
    patient_phone: "",
    appointment_date: "",
    appointment_time: "",
    reason: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form data
      const validatedData = appointmentSchema.parse(formData);

      // Insert appointment
      const { error } = await supabase.from("appointments").insert([{
        doctor_id: doctor.id,
        patient_name: validatedData.patient_name,
        patient_email: validatedData.patient_email,
        patient_phone: validatedData.patient_phone,
        appointment_date: validatedData.appointment_date,
        appointment_time: validatedData.appointment_time,
        reason: validatedData.reason || null,
        status: "pending",
      }]);

      if (error) throw error;

      toast.success("Appointment booked successfully!", {
        description: "You will receive a confirmation shortly.",
      });
      
      onClose();
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error("Invalid form data", {
          description: error.errors[0].message,
        });
      } else {
        console.error("Error booking appointment:", error);
        toast.error("Failed to book appointment", {
          description: "Please try again later.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split("T")[0];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Book Appointment</DialogTitle>
          <DialogDescription>
            with Dr. {doctor.name} - {doctor.specialization}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="patient_name">Full Name *</Label>
            <Input
              id="patient_name"
              required
              value={formData.patient_name}
              onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
              placeholder="John Doe"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="patient_email">Email *</Label>
            <Input
              id="patient_email"
              type="email"
              required
              value={formData.patient_email}
              onChange={(e) => setFormData({ ...formData, patient_email: e.target.value })}
              placeholder="john@example.com"
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="patient_phone">Phone Number *</Label>
            <Input
              id="patient_phone"
              type="tel"
              required
              value={formData.patient_phone}
              onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
              placeholder="+91-9876543210"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="appointment_date">Date *</Label>
              <Input
                id="appointment_date"
                type="date"
                required
                min={minDate}
                value={formData.appointment_date}
                onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="appointment_time">Time *</Label>
              <Input
                id="appointment_time"
                type="time"
                required
                value={formData.appointment_time}
                onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Visit (Optional)</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Brief description of your concern..."
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="bg-muted p-3 rounded-lg text-sm">
            <div className="font-medium mb-1">Consultation Fee</div>
            <div className="text-lg font-bold text-primary">₹{doctor.consultation_fee}</div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Booking..." : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
