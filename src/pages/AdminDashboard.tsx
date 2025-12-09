import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Camera, 
  LogOut, 
  Calendar, 
  Users, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  BarChart3,
  CalendarX,
  Trash2,
  Plus
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
}

interface Booking {
  id: string;
  user_id: string;
  event_type: string;
  package_type: string;
  event_date: string;
  event_time: string;
  location_address: string;
  guests_count: number | null;
  additional_notes: string | null;
  status: string;
  created_at: string;
  profile?: Profile;
}

// Precios por paquete (simulados)
const packagePrices: Record<string, number> = {
  "Paquete Básico": 3500,
  "Paquete Estándar": 6000,
  "Paquete Premium": 10000,
  "Paquete Bodas Básico": 15000,
  "Paquete Bodas Completo": 25000,
  "Paquete XV Años": 12000,
  "Paquete Baby Shower": 5000,
};

const COLORS = ['hsl(var(--primary))', 'hsl(142, 76%, 36%)', 'hsl(47, 92%, 50%)', 'hsl(200, 98%, 39%)', 'hsl(280, 65%, 60%)'];

interface BlockedDate {
  id: string;
  blocked_date: string;
  reason: string | null;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [selectedDateToBlock, setSelectedDateToBlock] = useState<Date>();
  const [blockReason, setBlockReason] = useState("");

  useEffect(() => {
    if (!roleLoading && !isAdmin) {
      navigate("/perfil");
      return;
    }

    if (isAdmin) {
      fetchBookings();
      fetchBlockedDates();
    }
  }, [isAdmin, roleLoading, navigate]);

  const fetchBlockedDates = async () => {
    const { data, error } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });

    if (!error && data) {
      setBlockedDates(data);
    }
  };

  const addBlockedDate = async () => {
    if (!selectedDateToBlock) {
      toast.error("Selecciona una fecha para bloquear");
      return;
    }

    const dateStr = format(selectedDateToBlock, "yyyy-MM-dd");
    
    const { error } = await supabase
      .from('blocked_dates')
      .insert({
        blocked_date: dateStr,
        reason: blockReason || null
      });

    if (error) {
      if (error.code === '23505') {
        toast.error("Esta fecha ya está bloqueada");
      } else {
        toast.error("Error al bloquear la fecha");
      }
      return;
    }

    toast.success("Fecha bloqueada correctamente");
    setSelectedDateToBlock(undefined);
    setBlockReason("");
    fetchBlockedDates();
  };

  const removeBlockedDate = async (id: string) => {
    const { error } = await supabase
      .from('blocked_dates')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error("Error al eliminar la fecha bloqueada");
      return;
    }

    toast.success("Fecha desbloqueada");
    fetchBlockedDates();
  };

  const fetchBookings = async () => {
    try {
      // Fetch bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (bookingsError) throw bookingsError;

      // Fetch profiles for all user_ids
      const userIds = [...new Set(bookingsData?.map(b => b.user_id) || [])];
      
      let profilesMap: Record<string, Profile> = {};
      
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name, phone')
          .in('id', userIds);
        
        if (profilesData) {
          profilesMap = profilesData.reduce((acc, profile) => {
            acc[profile.id] = profile;
            return acc;
          }, {} as Record<string, Profile>);
        }
      }

      // Combine bookings with profiles
      const bookingsWithProfiles = bookingsData?.map(booking => ({
        ...booking,
        profile: profilesMap[booking.user_id]
      })) || [];

      setBookings(bookingsWithProfiles);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Error al cargar las reservas');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (error) throw error;

      setBookings(prev => 
        prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b)
      );

      toast.success(`Reserva ${newStatus === 'confirmed' ? 'aceptada' : 'rechazada'} correctamente`);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Error al actualizar la reserva');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  if (roleLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Estadísticas
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const rejectedBookings = bookings.filter(b => b.status === 'rejected');

  // Calcular ganancias
  const totalRevenue = confirmedBookings.reduce((acc, b) => {
    return acc + (packagePrices[b.package_type] || 5000);
  }, 0);

  const pendingRevenue = pendingBookings.reduce((acc, b) => {
    return acc + (packagePrices[b.package_type] || 5000);
  }, 0);

  // Datos para gráficas
  const monthlyData = [
    { month: 'Ene', reservas: 4, ganancias: 18000 },
    { month: 'Feb', reservas: 6, ganancias: 28000 },
    { month: 'Mar', reservas: 8, ganancias: 42000 },
    { month: 'Abr', reservas: 5, ganancias: 25000 },
    { month: 'May', reservas: 9, ganancias: 48000 },
    { month: 'Jun', reservas: 12, ganancias: 65000 },
    { month: 'Jul', reservas: confirmedBookings.length, ganancias: totalRevenue },
  ];

  const eventTypeData = bookings.reduce((acc, b) => {
    const existing = acc.find(item => item.name === b.event_type);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: b.event_type, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="h-3 w-3 mr-1" /> Pendiente</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" /> Confirmado</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="h-3 w-3 mr-1" /> Rechazado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Camera className="h-8 w-8 text-primary" />
            <div>
              <h1 className="font-serif text-xl font-bold text-foreground">Panel de Administración</h1>
              <p className="text-sm text-muted-foreground">Miku Photo Art</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Reservas</CardTitle>
              <Calendar className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{bookings.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {pendingBookings.length} pendientes
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Confirmadas</CardTitle>
              <CheckCircle className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{confirmedBookings.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Eventos programados
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Ganancias Confirmadas</CardTitle>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                MXN
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Ganancias Pendientes</CardTitle>
              <TrendingUp className="h-5 w-5 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">${pendingRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Por confirmar
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Clock className="h-4 w-4 mr-2" />
              Solicitudes ({pendingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="confirmed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirmadas ({confirmedBookings.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Calendar className="h-4 w-4 mr-2" />
              Todas ({bookings.length})
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <BarChart3 className="h-4 w-4 mr-2" />
              Análisis
            </TabsTrigger>
            <TabsTrigger value="blocked" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <CalendarX className="h-4 w-4 mr-2" />
              Fechas Bloqueadas
            </TabsTrigger>
          </TabsList>

          {/* Pending Bookings */}
          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-yellow-600" />
                  Solicitudes Pendientes
                </CardTitle>
                <CardDescription>
                  Revisa y gestiona las nuevas solicitudes de reserva
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingBookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay solicitudes pendientes</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Evento</TableHead>
                          <TableHead>Paquete</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Ubicación</TableHead>
                          <TableHead>Precio Est.</TableHead>
                          <TableHead>Acciones</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingBookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{booking.profile?.full_name || 'Sin nombre'}</p>
                                <p className="text-sm text-muted-foreground">{booking.profile?.phone || 'Sin teléfono'}</p>
                              </div>
                            </TableCell>
                            <TableCell>{booking.event_type}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{booking.package_type}</Badge>
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{format(new Date(booking.event_date), "d MMM yyyy", { locale: es })}</p>
                                <p className="text-sm text-muted-foreground">{booking.event_time}</p>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate" title={booking.location_address}>
                              {booking.location_address}
                            </TableCell>
                            <TableCell className="font-medium">
                              ${(packagePrices[booking.package_type] || 5000).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Aceptar
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => updateBookingStatus(booking.id, 'rejected')}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Rechazar
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Confirmed Bookings */}
          <TabsContent value="confirmed">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Eventos Confirmados
                </CardTitle>
                <CardDescription>
                  Eventos programados próximamente
                </CardDescription>
              </CardHeader>
              <CardContent>
                {confirmedBookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay eventos confirmados</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Evento</TableHead>
                          <TableHead>Paquete</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Hora</TableHead>
                          <TableHead>Ubicación</TableHead>
                          <TableHead>Invitados</TableHead>
                          <TableHead>Estado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {confirmedBookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{booking.profile?.full_name || 'Sin nombre'}</p>
                                <p className="text-sm text-muted-foreground">{booking.profile?.phone || 'Sin teléfono'}</p>
                              </div>
                            </TableCell>
                            <TableCell>{booking.event_type}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{booking.package_type}</Badge>
                            </TableCell>
                            <TableCell className="font-medium">
                              {format(new Date(booking.event_date), "d MMM yyyy", { locale: es })}
                            </TableCell>
                            <TableCell>{booking.event_time}</TableCell>
                            <TableCell className="max-w-[200px] truncate" title={booking.location_address}>
                              {booking.location_address}
                            </TableCell>
                            <TableCell>{booking.guests_count || '-'}</TableCell>
                            <TableCell>{getStatusBadge(booking.status)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Bookings */}
          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Todas las Reservas
                </CardTitle>
                <CardDescription>
                  Historial completo de reservas
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No hay reservas registradas</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Evento</TableHead>
                          <TableHead>Paquete</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Creado</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{booking.profile?.full_name || 'Sin nombre'}</p>
                              </div>
                            </TableCell>
                            <TableCell>{booking.event_type}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{booking.package_type}</Badge>
                            </TableCell>
                            <TableCell>
                              {format(new Date(booking.event_date), "d MMM yyyy", { locale: es })}
                            </TableCell>
                            <TableCell>{getStatusBadge(booking.status)}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {format(new Date(booking.created_at), "d MMM yyyy", { locale: es })}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Ganancias por Mes
                  </CardTitle>
                  <CardDescription>Evolución de ingresos en los últimos meses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ganancias']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="ganancias" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Bookings Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Reservas por Mes
                  </CardTitle>
                  <CardDescription>Cantidad de eventos por mes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="reservas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Event Types Distribution */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Distribución por Tipo de Evento
                  </CardTitle>
                  <CardDescription>Porcentaje de reservas por tipo de evento</CardDescription>
                </CardHeader>
                <CardContent>
                  {eventTypeData.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No hay datos suficientes</p>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                      <div className="h-[250px] w-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={eventTypeData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {eventTypeData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-3">
                        {eventTypeData.map((entry, index) => (
                          <div key={entry.name} className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="text-sm font-medium">{entry.name}</span>
                            <Badge variant="outline">{entry.value}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </CardContent>
            </Card>
            </div>
          </TabsContent>

          {/* Blocked Dates */}
          <TabsContent value="blocked">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Bloquear Nueva Fecha
                  </CardTitle>
                  <CardDescription>
                    Selecciona una fecha para que los usuarios no puedan reservar en ella
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-center">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDateToBlock}
                      onSelect={setSelectedDateToBlock}
                      disabled={(date) => date < new Date()}
                      className="rounded-md border pointer-events-auto"
                      modifiers={{
                        blocked: blockedDates.map(bd => new Date(bd.blocked_date + 'T00:00:00'))
                      }}
                      modifiersStyles={{
                        blocked: { backgroundColor: 'hsl(0, 84%, 60%)', color: 'white', borderRadius: '50%' }
                      }}
                    />
                  </div>
                  
                  {selectedDateToBlock && (
                    <div className="space-y-4 pt-4 border-t">
                      <div>
                        <p className="text-sm font-medium mb-1">Fecha seleccionada:</p>
                        <Badge variant="outline" className="text-base">
                          {format(selectedDateToBlock, "d 'de' MMMM, yyyy", { locale: es })}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="reason">Razón (opcional)</Label>
                        <Input
                          id="reason"
                          value={blockReason}
                          onChange={(e) => setBlockReason(e.target.value)}
                          placeholder="Ej: Día festivo, Vacaciones, etc."
                        />
                      </div>
                      
                      <Button onClick={addBlockedDate} className="w-full">
                        <CalendarX className="h-4 w-4 mr-2" />
                        Bloquear Fecha
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarX className="h-5 w-5 text-red-500" />
                    Fechas Bloqueadas
                  </CardTitle>
                  <CardDescription>
                    Estas fechas aparecen en rojo en el calendario de reservas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {blockedDates.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <CalendarX className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No hay fechas bloqueadas</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {blockedDates.map((bd) => (
                        <div
                          key={bd.id}
                          className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900"
                        >
                          <div>
                            <p className="font-medium text-red-700 dark:text-red-400">
                              {format(new Date(bd.blocked_date + 'T00:00:00'), "EEEE, d 'de' MMMM yyyy", { locale: es })}
                            </p>
                            {bd.reason && (
                              <p className="text-sm text-red-600/70 dark:text-red-400/70">{bd.reason}</p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeBlockedDate(bd.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
