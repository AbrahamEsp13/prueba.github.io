import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CalendarIcon, MapPin } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const Reservar = () => {
  const navigate = useNavigate();
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [date, setDate] = useState<Date>();
  const [markerPosition, setMarkerPosition] = useState<[number, number]>([25.7903, -108.9856]);
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);

  const isDateBlocked = (dateToCheck: Date) => {
    return blockedDates.some(
      (blocked) =>
        blocked.getFullYear() === dateToCheck.getFullYear() &&
        blocked.getMonth() === dateToCheck.getMonth() &&
        blocked.getDate() === dateToCheck.getDate()
    );
  };
  
  const [formData, setFormData] = useState({
    eventType: "",
    eventTime: "",
    locationAddress: "",
    packageType: "",
    guestsCount: "",
    additionalNotes: "",
  });

  useEffect(() => {
    checkUser();
    fetchBlockedDates();
  }, []);

  const fetchBlockedDates = async () => {
    const { data, error } = await supabase
      .from('blocked_dates')
      .select('blocked_date');

    if (!error && data) {
      setBlockedDates(data.map(d => new Date(d.blocked_date + 'T00:00:00')));
    }
  };

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    // Initialize map
    mapRef.current = L.map(mapContainer.current).setView(markerPosition, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapRef.current);

    // Add draggable marker
    markerRef.current = L.marker(markerPosition, { draggable: true }).addTo(mapRef.current);

    markerRef.current.on("dragend", () => {
      if (markerRef.current) {
        const pos = markerRef.current.getLatLng();
        setMarkerPosition([pos.lat, pos.lng]);
        reverseGeocode(pos.lat, pos.lng);
      }
    });

    // Click to move marker
    mapRef.current.on("click", (e: L.LeafletMouseEvent) => {
      if (markerRef.current) {
        markerRef.current.setLatLng(e.latlng);
        setMarkerPosition([e.latlng.lat, e.latlng.lng]);
        reverseGeocode(e.latlng.lat, e.latlng.lng);
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'es'
          }
        }
      );
      const data = await response.json();
      if (data.display_name) {
        setFormData(prev => ({ ...prev, locationAddress: data.display_name }));
      }
    } catch (error) {
      console.error("Error en geocodificación inversa:", error);
    }
  };

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Debes iniciar sesión para hacer una reserva");
      navigate("/auth");
      return;
    }
    setUser(session.user);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Debes iniciar sesión");
      navigate("/auth");
      return;
    }

    if (!date || !formData.eventType || !formData.eventTime || !formData.packageType || !formData.locationAddress) {
      toast.error("Por favor completa todos los campos obligatorios");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("bookings").insert({
        user_id: user.id,
        event_type: formData.eventType,
        event_date: format(date, "yyyy-MM-dd"),
        event_time: formData.eventTime,
        location_address: formData.locationAddress,
        location_lat: markerPosition[0],
        location_lng: markerPosition[1],
        package_type: formData.packageType,
        guests_count: formData.guestsCount ? parseInt(formData.guestsCount) : null,
        additional_notes: formData.additionalNotes,
      });

      if (error) throw error;

      toast.success("¡Reserva creada exitosamente! Nos pondremos en contacto contigo pronto.");
      navigate("/perfil");
    } catch (error: any) {
      console.error("Error creating booking:", error);
      toast.error("Error al crear la reserva");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="font-serif text-5xl font-bold text-foreground mb-4">
              Reserva tu Evento
            </h1>
            <p className="text-lg text-muted-foreground">
              Completa el formulario y selecciona la ubicación de tu evento
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Detalles del Evento</CardTitle>
                <CardDescription>
                  Información básica sobre tu evento especial
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="eventType">Tipo de Evento *</Label>
                    <Select
                      value={formData.eventType}
                      onValueChange={(value) =>
                        setFormData({ ...formData, eventType: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Boda">Boda</SelectItem>
                        <SelectItem value="Quinceañera">Quinceañera</SelectItem>
                        <SelectItem value="Cumpleaños">Cumpleaños</SelectItem>
                        <SelectItem value="Baby Shower">Baby Shower</SelectItem>
                        <SelectItem value="Otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="packageType">Paquete *</Label>
                    <Select
                      value={formData.packageType}
                      onValueChange={(value) =>
                        setFormData({ ...formData, packageType: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el paquete" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Paquete Boda">Paquete Boda ($15,000)</SelectItem>
                        <SelectItem value="Paquete Quinceañera">Paquete Quinceañera ($8,000)</SelectItem>
                        <SelectItem value="Paquete Cumpleaños">Paquete Cumpleaños ($5,000)</SelectItem>
                        <SelectItem value="Paquete Baby Shower">Paquete Baby Shower ($4,500)</SelectItem>
                        <SelectItem value="Personalizado">Personalizado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Fecha del Evento *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP", { locale: es }) : "Selecciona una fecha"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          disabled={(date) => date < new Date() || isDateBlocked(date)}
                          initialFocus
                          className="pointer-events-auto"
                          modifiers={{
                            blocked: blockedDates
                          }}
                          modifiersStyles={{
                            blocked: { backgroundColor: 'hsl(0, 84%, 60%)', color: 'white', borderRadius: '50%' }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="eventTime">Hora del Evento *</Label>
                    <Input
                      id="eventTime"
                      type="time"
                      value={formData.eventTime}
                      onChange={(e) =>
                        setFormData({ ...formData, eventTime: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guestsCount">Número de Invitados (opcional)</Label>
                  <Input
                    id="guestsCount"
                    type="number"
                    min="1"
                    value={formData.guestsCount}
                    onChange={(e) =>
                      setFormData({ ...formData, guestsCount: e.target.value })
                    }
                    placeholder="Ej: 150"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalNotes">Notas Adicionales (opcional)</Label>
                  <Textarea
                    id="additionalNotes"
                    value={formData.additionalNotes}
                    onChange={(e) =>
                      setFormData({ ...formData, additionalNotes: e.target.value })
                    }
                    placeholder="Comparte cualquier detalle especial sobre tu evento..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-5 w-5" />
                  Ubicación del Evento
                </CardTitle>
                <CardDescription>
                  Indica dónde se realizará el evento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="locationAddress">Dirección *</Label>
                  <Input
                    id="locationAddress"
                    type="text"
                    value={formData.locationAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, locationAddress: e.target.value })
                    }
                    placeholder="Ej: Blvd. Rosales 1234, Los Mochis"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Mapa Interactivo</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Haz clic o arrastra el marcador para ajustar la ubicación exacta
                  </p>
                  <div 
                    ref={mapContainer}
                    className="w-full h-96 rounded-lg border overflow-hidden"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center">
              <Button type="submit" size="lg" disabled={loading} className="min-w-64">
                {loading ? "Procesando..." : "Confirmar Reserva"}
              </Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Reservar;
