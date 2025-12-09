import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "react-router-dom";
import weddingImg from "@/assets/wedding-package.jpg";
import quinceaneraImg from "@/assets/quinceanera-package.jpg";
import birthdayImg from "@/assets/birthday-package.jpg";
import babyshowerImg from "@/assets/babyshower-package.jpg";

const Paquetes = () => {
  const packages = [
    {
      title: "Paquete Boda",
      price: "$15,000",
      image: weddingImg,
      features: [
        "Cobertura de 8 horas",
        "2 fotógrafos profesionales",
        "600+ fotografías editadas",
        "Álbum digital premium",
        "Video resumen del evento",
        "Sesión de compromiso incluida",
        "Entrega en 30 días",
      ],
    },
    {
      title: "Paquete Quinceañera",
      price: "$8,000",
      image: quinceaneraImg,
      features: [
        "Cobertura de 6 horas",
        "1 fotógrafo profesional",
        "400+ fotografías editadas",
        "Álbum digital",
        "Sesión pre-quinceañera",
        "Retoque profesional",
        "Entrega en 25 días",
      ],
    },
    {
      title: "Paquete Cumpleaños",
      price: "$5,000",
      image: birthdayImg,
      features: [
        "Cobertura de 4 horas",
        "1 fotógrafo profesional",
        "250+ fotografías editadas",
        "Álbum digital",
        "Fotografías impresas (20 fotos)",
        "Edición profesional",
        "Entrega en 15 días",
      ],
    },
    {
      title: "Paquete Baby Shower",
      price: "$4,500",
      image: babyshowerImg,
      features: [
        "Cobertura de 3 horas",
        "1 fotógrafo profesional",
        "200+ fotografías editadas",
        "Álbum digital",
        "Sesión maternity opcional",
        "Retoque suave",
        "Entrega en 15 días",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="font-serif text-5xl md:text-6xl font-bold text-gray-900 mb-4">
              Nuestros Paquetes
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Elige el paquete perfecto para tu evento especial. Todos nuestros servicios incluyen edición profesional y entrega digital.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {packages.map((pkg, index) => (
              <Card
                key={index}
                className="overflow-hidden hover:shadow-xl transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative h-64">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                  <div className="absolute bottom-4 left-6">
                    <h2 className="font-serif text-3xl font-bold text-white mb-2">
                      {pkg.title}
                    </h2>
                    <p className="text-2xl font-semibold text-white">
                      {pkg.price}
                    </p>
                  </div>
                </div>

                <CardHeader>
                  <CardTitle className="text-xl">Incluye:</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-3">
                        <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to="/reservar">
                    <Button className="w-full mt-6">
                      Reservar Este Paquete
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-16 text-center bg-gray-50 p-8 rounded-lg max-w-4xl mx-auto">
            <h3 className="font-serif text-2xl font-bold text-gray-900 mb-4">
              ¿Necesitas algo personalizado?
            </h3>
            <p className="text-gray-600 mb-6">
              Podemos crear un paquete especial adaptado a tus necesidades específicas. Contáctanos para discutir tu evento.
            </p>
            <Link to="/reservar">
              <Button size="lg" variant="outline">
                Solicitar Cotización Personalizada
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Paquetes;
