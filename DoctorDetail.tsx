import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppointmentForm } from "@/components/AppointmentForm";
import { AppointmentsList } from "@/components/AppointmentsList";
import { ArrowLeft, Calendar, Clock, MapPin, Phone, Mail, Star, Award, Briefcase } from "lucide-react";
import { Database } from "@/integrations/supabase/types";

type Doctor = Database["public"]["Tables"]["doctors"]["Row"];

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDoctor();
    }
  }, [id]);

  const fetchDoctor = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("doctors")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching doctor:", error);
    } else {
      setDoctor(data);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 w-32 bg-muted rounded"></div>
            <div className="h-64 bg-muted rounded-xl"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-48 bg-muted rounded-xl"></div>
                <div className="h-48 bg-muted rounded-xl"></div>
              </div>
              <div className="h-96 bg-muted rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Doctor not found</h1>
          <Button onClick={() => navigate("/doctors")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Doctors
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate("/doctors")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Doctors
        </Button>

        {/* Doctor Header Card */}
        <Card className="mb-8 overflow-hidden shadow-medium">
          <div className="bg-gradient-to-r from-primary to-primary-glow p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <img
                src={doctor.image_url || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400"}
                alt={doctor.name}
                className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-strong"
              />
              <div className="flex-1 text-white">
                <h1 className="text-3xl font-bold mb-2">{doctor.name}</h1>
                <p className="text-xl text-white/90 mb-3">{doctor.specialization}</p>
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{doctor.rating}</span>
                  </div>
                  <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30">
                    <Briefcase className="h-3 w-3 mr-1" />
                    {doctor.experience} years exp
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-4">
                  <Button 
                    onClick={() => setShowAppointmentForm(true)}
                    size="lg"
                    className="bg-secondary hover:bg-secondary/90"
                  >
                    <Calendar className="mr-2 h-5 w-5" />
                    Book Appointment
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="bg-white/10 hover:bg-white/20 text-white border-white/30"
                    asChild
                  >
                    <a href={`tel:${doctor.phone}`}>
                      <Phone className="mr-2 h-5 w-5" />
                      Call Now
                    </a>
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-white mb-1">₹{doctor.consultation_fee}</div>
                <div className="text-white/80">Consultation Fee</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  About Dr. {doctor.name.split(" ").slice(-1)[0]}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{doctor.about}</p>
              </CardContent>
            </Card>

            {/* Qualifications */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>Qualifications & Experience</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Qualification</div>
                  <div className="font-semibold">{doctor.qualification}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Experience</div>
                  <div className="font-semibold">{doctor.experience} Years</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Specialization</div>
                  <div className="font-semibold">{doctor.specialization}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-1">Rating</div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{doctor.rating} / 5.0</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Appointments List */}
            <AppointmentsList doctorId={doctor.id} />
          </div>

          {/* Right Column - Contact & Availability */}
          <div className="space-y-6">
            {/* Availability */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg">Availability</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Days</div>
                    <div className="font-semibold">{doctor.available_days}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Timings</div>
                    <div className="font-semibold">{doctor.available_time}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">Phone</div>
                    <a href={`tel:${doctor.phone}`} className="font-semibold hover:text-primary transition-colors">
                      {doctor.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">Email</div>
                    <a href={`mailto:${doctor.email}`} className="font-semibold hover:text-primary transition-colors break-all">
                      {doctor.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-muted-foreground">Address</div>
                    <div className="font-semibold">{doctor.address}</div>
                    <div className="text-sm text-muted-foreground">{doctor.city}, {doctor.state}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Appointment Form Dialog */}
      {showAppointmentForm && (
        <AppointmentForm
          doctor={doctor}
          onClose={() => setShowAppointmentForm(false)}
        />
      )}
    </div>
  );
};

export default DoctorDetail;
