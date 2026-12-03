// Contenido de /conocenos/historia.
//
import churchImage from "../images/historia/iglesia.png";
import portraitImage from "../images/historia/scofield.jpg";

export const HERO = {
  title: "Un legado de fe que sigue vivo",
  subtitle: "Conoce el caminar de nuestra iglesia, cómo Dios ha obrado a lo largo de los años.",
  /**
   * Foto de fondo de la cabecera. Recomendado: horizontal, mínimo 1600px de ancho.
   * Se muestra en blanco y negro y se difumina con el fondo arriba y abajo.
   */
  image: churchImage,
};

export interface TimelineEvent {
  year: string;
  text: string;
}

// Agrega, quita o reordena eventos aquí: la cronología se arma sola.
export const EVENTS: TimelineEvent[] = [
  { year: "1890", text: "Ciro J. Scotfield funda la Misión Centroamericana" },
  { year: "1891", text: "Los misioneros Guillermo y Minnie McConnell llegan a San José por parte de la Misión Centroamericana" },
  { year: "1896", text: "El misionero Francisco Boyle y su esposa llegan a Cartago" },
  { year: "1897", text: "La congregación se establece con 3 familias: la de Francisco González, Martín González y José Obando" },
  { year: "1900", text: "Se registran oficialmente 15 miembros como parte de la congregación" },
  { year: "1925", text: "Por medio de ofrendas y donaciones de EEUU, por un valor de 1500 colones, se compra el lote en Avenida 2, Calle 6 para la construcción del templo" },
  { year: "1930", text: "Se termina la construcción del templo" },
  { year: "1940", text: "Se construye la primera Casa Pastoral en la esquina noroeste" },
  { year: "1950", text: "Se crea la Sociedad Femenil" },
  { year: "1961", text: "Se crea la Sociedad Juvenil" },
  { year: "1964", text: "Se reunían alrededor de 36 personas y se recogían 25 colones de ofrenda" },
  { year: "1969", text: "Construcción de nueva Casa Pastoral frente a la primera casa, y la primera se dedica a las clases de los niños" },
  { year: "1975", text: "Creación de la Asociación Evangélica Centroamericana de Costa Rica, que agrupa a todas las iglesias de la región" },
  { year: "1978", text: "Construcción de aulas de madera en la ubicación de la primera Casa Pastoral" },
  { year: "1984", text: "Se amplía el templo en 64 m² hacia el norte" },
  { year: "1989", text: "Construcción de salón, cocina y aulas de madera en un segundo piso" },
  { year: "1997", text: "Se abre la pared lateral al salón, para ampliar el templo" },
  { year: "2000", text: "Construcción de aulas encima de Casa Pastoral y se acondiciona la Casa Pastoral para usarla como aulas y oficinas" },
  { year: "2015", text: "Se presenta el proyecto Casa Nueva ante la AECCR, para así poder vender el templo actual y construir uno más grande" },
  { year: "2018", text: "Se registra una asistencia de 500 personas por fin de semana en 3 reuniones generales" },
  { year: "2026", text: "Continuará" },
];

export const STORY = {
  paragraph:
    "La historia de la Iglesia Cristo Viene inicia en el año 1890, cuando el misionero estadounidense Ciro J. Scotfield, preocupado porque Centroamérica era un campo misionero no atendido en el momento, funda una misión. Los primeros misioneros en llegar al país fueron Guillermo y Minnie McConnell quienes iniciaron en San José y eventualmente enviaron emisarios a la ciudad de Cartago. Desde el año 1894 se registran reuniones de creyentes en casas. Varios misioneros asumieron la labor de servicio en la primera iglesia, pero doña Lena Casseres es recordada como precursora de la construcción del templo. El lote se compró en 1925 y en 1930 se terminó. Y es a partir de esta fecha que contamos los años de nuestra iglesia.",
  portrait: {
    image: portraitImage,
    alt: "Retrato de Ciro J. Scofield",
    caption: "Ciro J. Scofield, fundador de la Misión Centroamericana",
  },
};
