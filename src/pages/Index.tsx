import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Heart, Star, Award } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import heroImage from "@/assets/hero-image.jpg";
import weddingImg from "@/assets/wedding-package.jpg";
import quinceaneraImg from "@/assets/quinceanera-package.jpg";
import birthdayImg from "@/assets/birthday-package.jpg";
import babyshowerImg from "@/assets/babyshower-package.jpg";

const Index = () => {
  const packages = [
    {
      title: "Bodas",
      description: "Capturamos cada detalle de tu día especial con elegancia y profesionalismo.",
      image: weddingImg,
      price: "Desde $15,000",
    },
    {
      title: "Quinceañeras",
      description: "Tu momento único merece ser inmortalizado con arte y sofisticación.",
      image: quinceaneraImg,
      price: "Desde $8,000",
    },
    {
      title: "Cumpleaños",
      description: "Celebramos contigo capturando momentos de alegría y diversión.",
      image: birthdayImg,
      price: "Desde $5,000",
    },
    {
      title: "Baby Shower",
      description: "Dulces momentos antes de la llegada del nuevo miembro de la familia.",
      image: babyshowerImg,
      price: "Desde $4,500",
    },
  ];

  const features = [
    {
      icon: Camera,
      title: "Equipo Profesional",
      description: "Utilizamos tecnología de última generación para capturar cada momento.",
    },
    {
      icon: Heart,
      title: "Pasión por el Detalle",
      description: "Cada fotografía es trabajada con dedicación y amor por nuestro arte.",
    },
    {
      icon: Star,
      title: "Experiencia Comprobada",
      description: "Más de 500 eventos capturados con clientes satisfechos.",
    },
    {
      icon: Award,
      title: "Calidad Garantizada",
      description: "Entrega profesional en formato digital de alta resolución.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 to-gray-900/40" />
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-serif text-5xl md:text-7xl font-bold text-white mb-6 animate-slide-up">
            Miku Photo Art
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto animate-fade-in">
            Capturamos los momentos más especiales de tu vida con arte y profesionalismo
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link to="/paquetes">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Ver Paquetes
              </Button>
            </Link>
            <Link to="/reservar">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
                Reservar Ahora
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Packages Preview */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Nuestros Paquetes
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Ofrecemos paquetes personalizados para cada tipo de evento especial
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {packages.map((pkg, index) => (
              <Card
                key={index}
                className="group overflow-hidden hover:shadow-xl transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-serif text-2xl font-bold text-white mb-2">
                      {pkg.title}
                    </h3>
                    <p className="text-white/90 font-semibold">{pkg.price}</p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-gray-600 mb-4">{pkg.description}</p>
                  <Link to="/paquetes">
                    <Button variant="outline" className="w-full">
                      Ver Detalles
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              ¿Por Qué Elegirnos?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Nos comprometemos con la excelencia en cada detalle
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="text-center space-y-4 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100">
                  <feature.icon className="w-8 h-8 text-gray-800" />
                </div>
                <h3 className="font-semibold text-xl text-gray-900">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">
            ¿Listo para Reservar tu Evento?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Contáctanos hoy y asegura tu fecha. Hagamos que tus momentos especiales sean inolvidables.
          </p>
          <Link to="/reservar">
            <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">
              Reservar Ahora
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
