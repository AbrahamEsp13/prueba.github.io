-- Crear tabla de fechas bloqueadas
CREATE TABLE public.blocked_dates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  blocked_date DATE NOT NULL UNIQUE,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id)
);

-- Habilitar RLS
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;

-- Todos pueden ver las fechas bloqueadas (para el calendario)
CREATE POLICY "Anyone can view blocked dates"
ON public.blocked_dates
FOR SELECT
USING (true);

-- Solo admins pueden insertar
CREATE POLICY "Admins can insert blocked dates"
ON public.blocked_dates
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Solo admins pueden eliminar
CREATE POLICY "Admins can delete blocked dates"
ON public.blocked_dates
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));