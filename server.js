const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

let productos = [
  {
    id: 1,
    nombre: "Blusa Lino Natural",
    precio: 580,
    categoria: "Blusas",
    imagen: "https://images.unsplash.com/photo-1594938298603-c8148c4b4769?w=400&q=80",
    descripcion: "Blusa oversize de lino natural, corte relajado"
  },
  {
    id: 2,
    nombre: "Pantalón Wide Leg",
    precio: 890,
    categoria: "Pantalones",
    imagen: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&q=80",
    descripcion: "Pantalón de tiro alto, pierna ancha en tela crepé"
  },
  {
    id: 3,
    nombre: "Vestido Midi Crema",
    precio: 1150,
    categoria: "Vestidos",
    imagen: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&q=80",
    descripcion: "Vestido midi con botones nacarados, silueta fluida"
  },
  {
    id: 4,
    nombre: "Cardigan Beige",
    precio: 720,
    categoria: "Sweaters",
    imagen: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&q=80",
    descripcion: "Cardigan largo de punto suave, cuello en V"
  },
  {
    id: 5,
    nombre: "Falda Satén Rosa",
    precio: 650,
    categoria: "Faldas",
    imagen: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&q=80",
    descripcion: "Falda midi de satén rosa palo con abertura lateral"
  },
  {
    id: 6,
    nombre: "Conjunto Lino Nude",
    precio: 1380,
    categoria: "Conjuntos",
    imagen: "https://images.unsplash.com/photo-1521341957697-b93449760f30?w=400&q=80",
    descripcion: "Conjunto de blusa y pantalón en lino nude"
  },
  {
    id: 7,
    nombre: "Top Tirantes Seda",
    precio: 420,
    categoria: "Tops",
    imagen: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&q=80",
    descripcion: "Top de tirantes finos en seda lavada color marfil"
  },
  {
    id: 8,
    nombre: "Trench Coat Camel",
    precio: 2100,
    categoria: "Abrigos",
    imagen: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&q=80",
    descripcion: "Gabardina clásica en tono camel, cinturón incluido"
  }
];

app.get('/api/productos', (req, res) => {
  setTimeout(() => {
    res.json(productos);
  }, 1200);
});

app.post('/api/productos', (req, res) => {
  const { nombre, precio, categoria, imagen, descripcion } = req.body;
  const nuevo = {
    id: productos.length + 1,
    nombre,
    precio: parseFloat(precio),
    categoria,
    imagen: imagen || `https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80`,
    descripcion: descripcion || ''
  };
  productos.push(nuevo);
  setTimeout(() => res.json(nuevo), 600);
});

app.listen(PORT, () => {
  console.log(`🌸 Rose Boutique corriendo en http://localhost:${PORT}`);
});
