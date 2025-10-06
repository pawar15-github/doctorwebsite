import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Calendar } from "lucide-react";
import { Database } from "@/integrations/supabase/types";

type Doctor = Database["public"]["Tables"]["doctors"]["Row"];

interface DoctorCardProps {
  doctor: Doctor;
}

export const DoctorCard = ({ doctor }: DoctorCardProps) => {
  const navigate = useNavigate();

  return (
    <Card className="group hover:shadow-medium transition-all duration-300 cursor-pointer overflow-hidden" onClick={() => navigate(`/doctor/${doctor.id}`)}>
      <div className="relative h-48 overflow-hidden">
        <img
          src={doctor.image_url || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400"}
          alt={doctor.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <Badge className="bg-white/90 text-foreground backdrop-blur-sm">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
            {doctor.rating}
          </Badge>
        </div>
      </div>
      
      <CardContent className="pt-4">
        <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{doctor.name}</h3>
        <p className="text-primary font-medium mb-2">{doctor.specialization}</p>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{doctor.about}</p>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <MapPin className="h-4 w-4" />
          <span>{doctor.city}, {doctor.state}</span>
        </div>
        
        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <div className="text-xs text-muted-foreground">Experience</div>
            <div className="font-semibold">{doctor.experience} Years</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">Consultation</div>
            <div className="font-semibold text-primary">₹{doctor.consultation_fee}</div>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="pt-0">
        <Button className="w-full" onClick={(e) => {
          e.stopPropagation();
          navigate(`/doctor/${doctor.id}`);
        }}>
          <Calendar className="mr-2 h-4 w-4" />
          View Profile & Book
        </Button>
      </CardFooter>
    </Card>
  );
};
