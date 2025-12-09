import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import weddingImg from "@/assets/wedding-package.jpg";
import quinceaneraImg from "@/assets/quinceanera-package.jpg";
import birthdayImg from "@/assets/birthday-package.jpg";
import babyshowerImg from "@/assets/babyshower-package.jpg";
import heroImg from "@/assets/hero-image.jpg";

const Galeria = () => {
  const galleryItems = [
    { image: heroImg, title: "Boda Elegante", category: "Bodas" },
    { image: weddingImg, title: "Momento Romántico", category: "Bodas" },
    { image: quinceaneraImg, title: "Quinceañera Dreams", category: "Quinceañeras" },
    { image: birthdayImg, title: "Celebración Familiar", category: "Cumpleaños" },
    { image: babyshowerImg, title: "Dulce Espera", category: "Baby Shower" },
    { image: heroImg, title: "Retrato Nupcial", category: "Bodas" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="font-serif text-5xl md:text-6xl font-bold text-gray-900 mb-4">
              Nuestra Galería
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explora algunos de nuestros trabajos más recientes y déjate inspirar para tu próximo evento.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item, index) => (
              <div
                key={index}
                className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-all duration-300 animate-slide-up"
                style={{ 
                  animationDelay: `${index * 100}ms`,
                  aspectRatio: "4/5"
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm mb-3">
                      {item.category}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <p className="text-gray-600 mb-6">
              ¿Te gustó lo que viste? Estos son solo algunos ejemplos de nuestro trabajo.
            </p>
            <p className="text-sm text-gray-500">
              Síguenos en nuestras redes sociales para ver más de nuestro portafolio.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Galeria;
