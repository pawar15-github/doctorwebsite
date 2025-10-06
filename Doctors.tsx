import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DoctorCard } from "@/components/DoctorCard";
import { Navigation } from "@/components/Navigation";
import { Search, Filter } from "lucide-react";
import { Database } from "@/integrations/supabase/types";

type Doctor = Database["public"]["Tables"]["doctors"]["Row"];

const Doctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
    
    // Load search params
    const spec = searchParams.get("specialization");
    const search = searchParams.get("search");
    if (spec) setSpecializationFilter(spec);
    if (search) setSearchTerm(search);
  }, [searchParams]);

  const fetchDoctors = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("doctors")
      .select("*")
      .order("rating", { ascending: false });

    if (error) {
      console.error("Error fetching doctors:", error);
    } else {
      setDoctors(data || []);
      setFilteredDoctors(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    let filtered = doctors;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (doc) =>
          doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Specialization filter
    if (specializationFilter && specializationFilter !== "all") {
      filtered = filtered.filter((doc) => doc.specialization === specializationFilter);
    }

    // City filter
    if (cityFilter && cityFilter !== "all") {
      filtered = filtered.filter((doc) => doc.city === cityFilter);
    }

    setFilteredDoctors(filtered);
  }, [searchTerm, specializationFilter, cityFilter, doctors]);

  const specializations = Array.from(new Set(doctors.map((d) => d.specialization)));
  const cities = Array.from(new Set(doctors.map((d) => d.city)));

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Search Hero */}
      <section className="relative py-16 bg-gradient-to-br from-primary via-primary-glow to-secondary overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJWMzRoMnYyaDJ2Mmg0djJoLTJ2Mmg0djJoLTJ2Mmg0djJoLTJ2LTJoLTJ2Mmg0djJoLTJ2Mmg0djJoLTJ2Mmg0djJoLTJ2LTJoLTJ2Mmg0djJoLTJ2Mmg0djJoLTJ2LTJoLTJ2Mmg0djJoLTJ2Mmg0di0yaC0ydi0yaDJ2LTJoLTJ2LTJoMnYtMmgtMnYtMmgydi0yaC0ydi0yaDJ2LTJoLTJ2LTJoMnYtMmgtMnYtMmgydi0yaC0yek0zOCAzNnYyaC0ydi0yaDJ6bTQgMHYyaC0ydi0yaDJ6bTAgNHYyaC0ydi0yaDJ6bTAgNHYyaC0ydi0yaDJ6bS00IDB2MmgtMnYtMmgyem0wIDR2MmgtMnYtMmgyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-10"></div>
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center text-white mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Perfect Doctor</h1>
            <p className="text-lg text-white/90">Search from our network of trusted healthcare professionals</p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-strong p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-12 border-0 focus-visible:ring-primary"
                />
              </div>
              <div className="flex gap-2">
                <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
                  <SelectTrigger className="w-[200px] h-12">
                    <SelectValue placeholder="Specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specializations</SelectItem>
                    {specializations.map((spec) => (
                      <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={cityFilter} onValueChange={setCityFilter}>
                  <SelectTrigger className="w-[180px] h-12">
                    <SelectValue placeholder="City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                {filteredDoctors.length} {filteredDoctors.length === 1 ? 'Doctor' : 'Doctors'} Found
              </h2>
              <p className="text-muted-foreground">Browse and book appointments with top healthcare professionals</p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-card rounded-xl h-64 animate-pulse" />
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No doctors found</h3>
              <p className="text-muted-foreground">Try adjusting your search filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Doctors;
