export const RESTAURANT = {
  name: "El Kiosco",
  description: "Restaurante de cocina contemporánea con ambiente acogedor, especializado en tapas y platos de temporada.",
  location: "Calle Principal 42, Ciudad",
  phone: "+1 (555) 123-4567",
  email: "reservas@elkiosco.com",
  instagram: "@elkioscorestaurante",
  hours: {
    "Lunes": "Cerrado",
    "Martes": "13:00 - 23:00",
    "Miércoles": "13:00 - 23:00",
    "Jueves": "13:00 - 23:00",
    "Viernes": "13:00 - 00:00",
    "Sábado": "12:00 - 00:00",
    "Domingo": "12:00 - 22:00",
  },
  reservationSlots: ["13:00", "13:30", "14:00", "14:30", "15:00", "20:00", "20:30", "21:00", "21:30", "22:00"],
  maxPartySize: 10,
  menu: {
    tapas: [
      { name: "Croquetas de jamón ibérico", price: 12, description: "Cremosas croquetas artesanales" },
      { name: "Patatas bravas", price: 8, description: "Con salsa brava y alioli" },
      { name: "Pulpo a la gallega", price: 18, description: "Con pimentón y aceite de oliva" },
      { name: "Tabla de quesos", price: 16, description: "Selección de quesos artesanos" },
    ],
    principales: [
      { name: "Cochinillo confitado", price: 28, description: "Con manzana asada y puré de patata" },
      { name: "Solomillo de ternera", price: 32, description: "Con salsa de trufa y patatas rosti" },
      { name: "Merluza a la vasca", price: 24, description: "Con almejas, guisantes y espárragos" },
      { name: "Risotto de setas", price: 19, description: "Con parmesano y aceite de trufa" },
    ],
    postres: [
      { name: "Coulant de chocolate", price: 8, description: "Con helado de vainilla" },
      { name: "Crema catalana", price: 7, description: "Receta tradicional" },
      { name: "Tarta de queso vasca", price: 8, description: "Burnt cheesecake con coulis de frutos rojos" },
    ],
    bebidas: [
      { name: "Vinos por copa", price: "5-12", description: "Selección de vinos nacionales e internacionales" },
      { name: "Cervezas artesanas", price: "4-6", description: "Variedad de estilos locales" },
      { name: "Cócteles de autor", price: 10, description: "Creaciones únicas del bar" },
      { name: "Agua mineral", price: 3, description: "Natural o con gas" },
    ],
  },
};

export type Restaurant = typeof RESTAURANT;
