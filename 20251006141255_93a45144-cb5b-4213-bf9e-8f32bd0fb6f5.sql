-- Create doctors table
CREATE TABLE public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  qualification TEXT NOT NULL,
  experience INTEGER NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  consultation_fee INTEGER NOT NULL,
  image_url TEXT,
  available_days TEXT NOT NULL,
  available_time TEXT NOT NULL,
  about TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID REFERENCES public.doctors(id) ON DELETE CASCADE NOT NULL,
  patient_name TEXT NOT NULL,
  patient_email TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Doctors are viewable by everyone
CREATE POLICY "Doctors are viewable by everyone"
  ON public.doctors
  FOR SELECT
  USING (true);

-- Appointments are viewable by everyone (for doctor detail pages)
CREATE POLICY "Appointments are viewable by everyone"
  ON public.appointments
  FOR SELECT
  USING (true);

-- Anyone can create an appointment (public booking)
CREATE POLICY "Anyone can create appointments"
  ON public.appointments
  FOR INSERT
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX idx_doctors_specialization ON public.doctors(specialization);
CREATE INDEX idx_doctors_city ON public.doctors(city);
CREATE INDEX idx_doctors_rating ON public.doctors(rating DESC);
CREATE INDEX idx_appointments_doctor_id ON public.appointments(doctor_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);

-- Insert sample doctors data
INSERT INTO public.doctors (name, specialization, qualification, experience, rating, phone, email, address, city, state, consultation_fee, available_days, available_time, about, image_url) VALUES
('Dr. Rajesh Kumar Sharma', 'Cardiologist', 'MBBS, MD (Cardiology), DM (Cardiology)', 15, 4.8, '+91-9876543210', 'rajesh.sharma@email.com', 'Apollo Hospital, Sector 26, Near City Center Mall', 'New Delhi', 'Delhi', 800, 'Mon-Sat', '10:00 AM - 6:00 PM', 'Dr. Rajesh Kumar Sharma is a renowned cardiologist with over 15 years of experience in treating heart conditions. He specializes in interventional cardiology and has performed over 2000 successful procedures.', 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400'),
('Dr. Priya Patel', 'Dermatologist', 'MBBS, MD (Dermatology)', 8, 4.6, '+91-9876543211', 'priya.patel@email.com', 'Fortis Hospital, Andheri West, Mumbai', 'Mumbai', 'Maharashtra', 600, 'Mon-Fri', '9:00 AM - 5:00 PM', 'Dr. Priya Patel is a skilled dermatologist specializing in cosmetic dermatology and skin cancer treatment. She has helped thousands of patients achieve healthy, beautiful skin.', 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400'),
('Dr. Amit Singh', 'Orthopedic Surgeon', 'MBBS, MS (Orthopedics)', 12, 4.7, '+91-9876543212', 'amit.singh@email.com', 'Max Hospital, Golf Course Road, Sector 38', 'Gurgaon', 'Haryana', 900, 'Mon-Sat', '8:00 AM - 7:00 PM', 'Dr. Amit Singh is an experienced orthopedic surgeon specializing in joint replacement and sports medicine. He has successfully treated numerous athletes and patients with complex orthopedic conditions.', 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400'),
('Dr. Sunita Reddy', 'Pediatrician', 'MBBS, MD (Pediatrics)', 10, 4.9, '+91-9876543213', 'sunita.reddy@email.com', 'Rainbow Children Hospital, Banjara Hills', 'Hyderabad', 'Telangana', 500, 'Mon-Sun', '9:00 AM - 8:00 PM', 'Dr. Sunita Reddy is a compassionate pediatrician with a decade of experience in child healthcare. She is known for her gentle approach and expertise in treating childhood illnesses and developmental issues.', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400'),
('Dr. Vikram Malhotra', 'Neurologist', 'MBBS, MD (Neurology), DM (Neurology)', 18, 4.8, '+91-9876543214', 'vikram.malhotra@email.com', 'Medanta Hospital, Sector 38', 'Gurgaon', 'Haryana', 1000, 'Tue-Sat', '11:00 AM - 6:00 PM', 'Dr. Vikram Malhotra is a distinguished neurologist with extensive experience in treating neurological disorders. His areas of expertise include stroke management, epilepsy, and movement disorders.', 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400'),
('Dr. Meera Krishnan', 'Gynecologist', 'MBBS, MS (Obstetrics & Gynecology)', 14, 4.7, '+91-9876543215', 'meera.krishnan@email.com', 'Cloudnine Hospital, Jayanagar', 'Bangalore', 'Karnataka', 700, 'Mon-Sat', '10:00 AM - 5:00 PM', 'Dr. Meera Krishnan is a highly respected gynecologist specializing in high-risk pregnancies and minimally invasive surgeries. She has delivered over 3000 babies and performed numerous successful procedures.', 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400');

-- Enable realtime for appointments
ALTER TABLE public.appointments REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;