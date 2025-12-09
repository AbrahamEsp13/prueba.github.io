import { Camera, Mail, Phone, MapPin, Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Camera className="h-8 w-8 text-gray-100" />
              <span className="font-serif text-xl font-bold text-gray-100">
                Miku Photo Art
              </span>
            </div>
            <p className="text-sm">
              Capturamos los momentos más especiales de tu vida con arte y profesionalismo.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-gray-100 mb-4">Enlaces</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-gray-100 transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/paquetes" className="hover:text-gray-100 transition-colors">
                  Paquetes
                </Link>
              </li>
              <li>
                <Link to="/galeria" className="hover:text-gray-100 transition-colors">
                  Galería
                </Link>
              </li>
              <li>
                <Link to="/reservar" className="hover:text-gray-100 transition-colors">
                  Reservar
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-gray-100 mb-4">Contacto</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>+52 6681 968 648</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>info@mikuphotoart.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>Los Mochis, Sin.</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-semibold text-gray-100 mb-4">Síguenos</h3>
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/mikuphotoart/"
                className="hover:text-gray-100 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-6 w-6" />
              </a>
              <a
                href="https://www.facebook.com/mikucreativo/"
                className="hover:text-gray-100 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; 2025 Miku Photo Art. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
