// MANTENIMIENTO: con activo:true el publico ve /mantenimiento.html. Para probar
// la web real se entra con ?prueba=si (dura hasta cerrar la pestana). Quien viene
// de pagar (?id=, ?pago=) nunca se desvia. Al prenderlo o apagarlo, subir ?v=.
window.FV_MANTENIMIENTO={activo:false};
(function(){
  if(typeof location==="undefined")return; // generadores de Node
  try{
    var q=new URLSearchParams(location.search);
    if(q.get("prueba")==="si")sessionStorage.setItem("fv_prueba","1");
    if(!window.FV_MANTENIMIENTO.activo||q.has("id")||q.has("pago")||sessionStorage.getItem("fv_prueba"))return;
  }catch(e){if(!window.FV_MANTENIMIENTO.activo)return}
  location.replace("/mantenimiento.html?de="+encodeURIComponent(location.pathname));
})();
const PRODUCTS=[
  {
    "id": "lampara-caribe-brisa",
    "sku": "LAM-002",
    "cat": "lamparas",
    "name": "Lámpara Caribe Brisa",
    "price": 299000,
    "size": "27 cm de alto × 12 cm diámetro inferior × 10 cm diámetro superior",
    "materials": "Vidrio — vitrofusión · casquillo E27",
    "colors": [
      "Transparente",
      "Azul",
      "Gris",
      "Verde"
    ],
    "uses": "Luz colgante de autor para cocina, comedor o un rincón especial. Cada lámpara es una pieza única e irrepetible.",
    "images": [
      "img/lampara-caribe-brisa/lampara-caribe-brisa-01.jpg?v=2",
      "img/lampara-caribe-brisa/lampara-caribe-brisa-02.jpg?v=2",
      "img/lampara-caribe-brisa/lampara-caribe-brisa-03.jpg?v=2",
      "img/lampara-caribe-brisa/lampara-caribe-brisa-04.jpg?v=2",
      "img/lampara-caribe-brisa/lampara-caribe-brisa-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 0,
      "Gris": 3,
      "Transparente": 2,
      "Verde": 1
    }
  },
  {
    "id": "lampara-caribe-coral",
    "sku": "LAM-003",
    "cat": "lamparas",
    "name": "Lámpara Caribe Coral",
    "price": 160000,
    "size": "17 cm de alto × 7 cm diámetro inferior × 15 cm diámetro superior",
    "materials": "Vidrio — vitrofusión · casquillo E27",
    "colors": [
      "Transparente",
      "Azul",
      "Gris",
      "Verde agua"
    ],
    "uses": "Luz colgante de autor para cocina, comedor o un rincón especial. Cada lámpara es una pieza única e irrepetible.",
    "images": [
      "img/lampara-caribe-coral/lampara-caribe-coral-01.jpg?v=2",
      "img/lampara-caribe-coral/lampara-caribe-coral-02.jpg?v=2",
      "img/lampara-caribe-coral/lampara-caribe-coral-03.jpg?v=2",
      "img/lampara-caribe-coral/lampara-caribe-coral-04.jpg?v=2",
      "img/lampara-caribe-coral/lampara-caribe-coral-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Gris": 3,
      "Transparente": 4,
      "Verde agua": 1
    }
  },
  {
    "id": "lampara-caribe-marea",
    "sku": "LAM-004",
    "cat": "lamparas",
    "name": "Lámpara Caribe Marea",
    "price": 299000,
    "size": "25 cm de alto × 21 cm diámetro inferior × 9 cm diámetro superior",
    "materials": "Vidrio — vitrofusión · casquillo E27",
    "colors": [
      "Transparente",
      "Azul",
      "Gris",
      "Verde",
      "Ámbar"
    ],
    "uses": "Luz colgante de autor para cocina, comedor o un rincón especial. Cada lámpara es una pieza única e irrepetible.",
    "images": [
      "img/lampara-caribe-marea/lampara-caribe-marea-01.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-02.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-03.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-04.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-05.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-06.jpg?v=2",
      "img/lampara-caribe-marea/lampara-caribe-marea-07.jpg?v=1",
      "img/lampara-caribe-marea/lampara-caribe-marea-08.jpg?v=1"
    ],
    "colorImages": {
      "Azul": 1,
      "Gris": 0,
      "Transparente": 5,
      "Verde": 3,
      "Ámbar": 6
    }
  },
  {
    "id": "aplique-caribe-marea",
    "sku": "LAM-005",
    "cat": "lamparas",
    "name": "Aplique Caribe Marea",
    "hidden": true,
    "price": 289000,
    "size": "18 cm de alto × 19 cm diámetro inferior × 9 cm diámetro superior",
    "materials": "Vidrio — vitrofusión · casquillo E27",
    "colors": [
      "Transparente",
      "Azul",
      "Gris",
      "Verde"
    ],
    "uses": "Aplique de pared de autor, luz cálida para un rincón especial. Cada pieza es única e irrepetible.",
    "images": [
      "img/aplique-caribe-marea/aplique-caribe-marea-01.jpg?v=2",
      "img/aplique-caribe-marea/aplique-caribe-marea-02.jpg?v=2",
      "img/aplique-caribe-marea/aplique-caribe-marea-03.jpg?v=2",
      "img/aplique-caribe-marea/aplique-caribe-marea-04.jpg?v=2",
      "img/aplique-caribe-marea/aplique-caribe-marea-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Gris": 0,
      "Transparente": 3,
      "Verde": 1
    }
  },
  {
    "id": "mini-lampara-caribe-marea",
    "sku": "LAM-006",
    "cat": "lamparas",
    "name": "Mini Lámpara Caribe Marea",
    "hidden": true,
    "price": 169000,
    "size": "10 cm de alto × 14 cm diámetro inferior",
    "materials": "Vidrio — vitrofusión · casquillo E27",
    "colors": [
      "Verde",
      "Gris",
      "Ámbar",
      "Azul",
      "Transparente"
    ],
    "uses": "Luz colgante de autor para cocina, comedor o un rincón especial. Cada lámpara es una pieza única e irrepetible.",
    "images": [
      "img/mini-lampara-caribe-marea/mini-lampara-caribe-marea-01.jpg?v=1",
      "img/mini-lampara-caribe-marea/mini-lampara-caribe-marea-02.jpg?v=1",
      "img/mini-lampara-caribe-marea/mini-lampara-caribe-marea-03.jpg?v=1",
      "img/mini-lampara-caribe-marea/mini-lampara-caribe-marea-04.jpg?v=1",
      "img/mini-lampara-caribe-marea/mini-lampara-caribe-marea-05.jpg?v=1"
    ],
    "colorImages": {
      "Verde": 0,
      "Gris": 1,
      "Ámbar": 2,
      "Azul": 3,
      "Transparente": 4
    }
  },
  {
    "id": "bandeja-maxi-rect-ondas",
    "sku": "BAN-001",
    "cat": "bandejas",
    "name": "Maxi Bandeja Trama",
    "price": 340000,
    "size": "60 cm largo × 35 cm fondo × 4 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Turquesa"
    ],
    "uses": "Para servir, centro de mesa, pieza decorativa.",
    "images": [
      "img/bandeja-maxi-rect-ondas/bandeja-maxi-rect-ondas-01.jpg?v=2",
      "img/bandeja-maxi-rect-ondas/bandeja-maxi-rect-ondas-02.jpg?v=2",
      "img/bandeja-maxi-rect-ondas/bandeja-maxi-rect-ondas-03.jpg?v=2",
      "img/bandeja-maxi-rect-ondas/bandeja-maxi-rect-ondas-06.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 0,
      "Turquesa": 1
    }
  },
  {
    "id": "bandeja-hoja-maxi-irregular",
    "sku": "CEN-014",
    "cat": "centros-mesa",
    "name": "Hoja Orgánica Midi",
    "price": 310000,
    "size": "60 cm largo × 40 cm ancho × 4 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Amarillo",
      "Azul",
      "Verde"
    ],
    "uses": "Para servir, centro de mesa, pieza decorativa.",
    "images": [
      "img/bandeja-hoja-maxi-irregular/bandeja-hoja-maxi-irregular-01.jpg?v=2",
      "img/bandeja-hoja-maxi-irregular/bandeja-hoja-maxi-irregular-02.jpg?v=2",
      "img/bandeja-hoja-maxi-irregular/bandeja-hoja-maxi-irregular-03.jpg?v=2",
      "img/bandeja-hoja-maxi-irregular/bandeja-hoja-maxi-irregular-04.jpg?v=2"
    ],
    "colorImages": {
      "Amarillo": 2,
      "Azul": 3,
      "Verde": 0
    }
  },
  {
    "id": "bandeja-hoja-midi-relieve",
    "sku": "CEN-015",
    "cat": "centros-mesa",
    "name": "Hoja Orgánica",
    "price": 290000,
    "size": "50 cm largo × 26 cm ancho × 3 cm alto (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Verde",
      "Verde y amarillo degradé",
      "Azul"
    ],
    "uses": "Bandeja para servir, bandeja decorativa.",
    "images": [
      "img/bandeja-hoja-midi-relieve/bandeja-hoja-midi-relieve-01.jpg?v=2",
      "img/bandeja-hoja-midi-relieve/bandeja-hoja-midi-relieve-02.jpg?v=2",
      "img/bandeja-hoja-midi-relieve/bandeja-hoja-midi-relieve-03.jpg?v=2",
      "img/bandeja-hoja-midi-relieve/bandeja-hoja-midi-relieve-04.jpg?v=2",
      "img/bandeja-hoja-midi-relieve/bandeja-hoja-midi-relieve-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Transparente": 4,
      "Verde y amarillo degradé": 1,
      "Verde": 0
    }
  },
  {
    "id": "bandeja-hoja-jaspeada-xl",
    "sku": "CEN-016",
    "cat": "centros-mesa",
    "name": "Hoja Orgánica Maxi",
    "price": 340000,
    "size": "60 cm largo × 46 cm ancho × 3 cm alto (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Amarillo",
      "Transparente degradé verde"
    ],
    "uses": "Bandeja para servir, bandeja decorativa.",
    "images": [
      "img/bandeja-hoja-jaspeada-xl/bandeja-hoja-jaspeada-xl-01.jpg?v=2",
      "img/bandeja-hoja-jaspeada-xl/bandeja-hoja-jaspeada-xl-02.jpg?v=2",
      "img/bandeja-hoja-jaspeada-xl/bandeja-hoja-jaspeada-xl-03.jpg?v=2",
      "img/bandeja-hoja-jaspeada-xl/bandeja-hoja-jaspeada-xl-04.jpg?v=2"
    ],
    "colorImages": {
      "Amarillo": 0,
      "Transparente degradé verde": 1
    }
  },
  {
    "id": "centro-mesa-redondo-mosaico",
    "sku": "CEN-001",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Mosaico",
    "price": 210000,
    "size": "Diámetro 32 cm × 6 cm alto (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Celeste"
    ],
    "uses": "Frutero, centro de mesa, objeto de diseño decorativo.",
    "images": [
      "img/centro-mesa-redondo-mosaico/centro-mesa-redondo-mosaico-01.jpg?v=2",
      "img/centro-mesa-redondo-mosaico/centro-mesa-redondo-mosaico-02.jpg?v=2",
      "img/centro-mesa-redondo-mosaico/centro-mesa-redondo-mosaico-03.jpg?v=2",
      "img/centro-mesa-redondo-mosaico/centro-mesa-redondo-mosaico-04.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Celeste": 2,
      "Transparente": 0
    }
  },
  {
    "id": "centro-mesa-ovalado-franjas",
    "sku": "CEN-002",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Oval Vetas",
    "price": 320000,
    "size": "54 cm largo × 38 cm ancho × 9 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Verde agua"
    ],
    "uses": "Recipiente para servir, frutero, centro de mesa.",
    "images": [
      "img/centro-mesa-ovalado-franjas/centro-mesa-ovalado-franjas-01.jpg?v=2",
      "img/centro-mesa-ovalado-franjas/centro-mesa-ovalado-franjas-02.jpg?v=2",
      "img/centro-mesa-ovalado-franjas/centro-mesa-ovalado-franjas-03.jpg?v=2",
      "img/centro-mesa-ovalado-franjas/centro-mesa-ovalado-franjas-04.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 3,
      "Transparente": 2,
      "Verde agua": 0
    }
  },
  {
    "id": "centro-mesa-ovalado-mosaico",
    "sku": "CEN-003",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Oval Mosaico",
    "price": 330000,
    "size": "54 cm largo × 38 cm ancho × 9 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Transparente"
    ],
    "uses": "Pieza de arte, centro de mesa, frutero.",
    "images": [
      "img/centro-mesa-ovalado-mosaico/centro-mesa-ovalado-mosaico-01.jpg?v=2",
      "img/centro-mesa-ovalado-mosaico/centro-mesa-ovalado-mosaico-02.jpg?v=2",
      "img/centro-mesa-ovalado-mosaico/centro-mesa-ovalado-mosaico-03.jpg?v=2",
      "img/centro-mesa-ovalado-mosaico/centro-mesa-ovalado-mosaico-04.jpg?v=2",
      "img/centro-mesa-ovalado-mosaico/centro-mesa-ovalado-mosaico-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Transparente": 0
    }
  },
  {
    "id": "centro-mesa-conico-mosaico",
    "sku": "CEN-004",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cónico Mosaico",
    "price": 320000,
    "size": "Diámetro sup. 42 cm × diámetro inf. 10 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Celeste",
      "Azul",
      "Verde",
      "Transparente"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-conico-mosaico/centro-mesa-conico-mosaico-01.jpg?v=2",
      "img/centro-mesa-conico-mosaico/centro-mesa-conico-mosaico-02.jpg?v=2",
      "img/centro-mesa-conico-mosaico/centro-mesa-conico-mosaico-03.jpg?v=2",
      "img/centro-mesa-conico-mosaico/centro-mesa-conico-mosaico-04.jpg?v=2",
      "img/centro-mesa-conico-mosaico/centro-mesa-conico-mosaico-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Celeste": 1,
      "Transparente": 3,
      "Verde": 0
    }
  },
  {
    "id": "centro-mesa-conico-degrade",
    "sku": "CEN-005",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cónico Degradé",
    "price": 310000,
    "size": "Diámetro sup. 42 cm × diámetro inf. 10 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente degradé verde-amarillo-turquesa",
      "Aguamarina degradé verde-amarillo"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-conico-degrade/centro-mesa-conico-degrade-01.jpg?v=2",
      "img/centro-mesa-conico-degrade/centro-mesa-conico-degrade-02.jpg?v=2",
      "img/centro-mesa-conico-degrade/centro-mesa-conico-degrade-03.jpg?v=2",
      "img/centro-mesa-conico-degrade/centro-mesa-conico-degrade-04.jpg?v=2"
    ],
    "colorImages": {
      "Aguamarina degradé verde-amarillo": 2,
      "Transparente degradé verde-amarillo-turquesa": 0
    }
  },
  {
    "id": "centro-mesa-ovalado-hojas",
    "sku": "CEN-006",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Oval Hojas",
    "price": 320000,
    "size": "54 cm largo × 38 cm ancho × 9 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Verde"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-ovalado-hojas/centro-mesa-ovalado-hojas-01.jpg?v=2",
      "img/centro-mesa-ovalado-hojas/centro-mesa-ovalado-hojas-02.jpg?v=2",
      "img/centro-mesa-ovalado-hojas/centro-mesa-ovalado-hojas-03.jpg?v=2",
      "img/centro-mesa-ovalado-hojas/centro-mesa-ovalado-hojas-04.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Verde": 0
    }
  },
  {
    "id": "centro-mesa-conico-hojas",
    "sku": "CEN-007",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cónico Hojas",
    "price": 320000,
    "size": "Diámetro sup. 42 cm × diámetro inf. 10 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-conico-hojas/centro-mesa-conico-hojas-01.jpg?v=2",
      "img/centro-mesa-conico-hojas/centro-mesa-conico-hojas-02.jpg?v=2",
      "img/centro-mesa-conico-hojas/centro-mesa-conico-hojas-03.jpg?v=2",
      "img/centro-mesa-conico-hojas/centro-mesa-conico-hojas-04.jpg?v=2"
    ],
    "colorImages": {
      "Transparente": 0
    }
  },
  {
    "id": "centro-mesa-cuadrado-mosaico",
    "sku": "CEN-008",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cuadrado Mosaico",
    "price": 310000,
    "size": "37 × 37 cm × 16 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Celeste",
      "Gris"
    ],
    "uses": "Frutero, ensaladera, centro de mesa, pieza decorativa.",
    "images": [
      "img/centro-mesa-cuadrado-mosaico/centro-mesa-cuadrado-mosaico-01.jpg?v=2",
      "img/centro-mesa-cuadrado-mosaico/centro-mesa-cuadrado-mosaico-02.jpg?v=2",
      "img/centro-mesa-cuadrado-mosaico/centro-mesa-cuadrado-mosaico-03.jpg?v=2",
      "img/centro-mesa-cuadrado-mosaico/centro-mesa-cuadrado-mosaico-04.jpg?v=2"
    ],
    "colorImages": {
      "Celeste": 2,
      "Gris": 0
    }
  },
  {
    "id": "centro-mesa-ovalado-liso",
    "sku": "CEN-009",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Oval",
    "price": 300000,
    "size": "54 cm largo × 38 cm ancho × 9 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Dorado",
      "Transparente",
      "Gris",
      "Azul"
    ],
    "uses": "Frutero, ensaladera, centro de mesa, pieza decorativa.",
    "images": [
      "img/centro-mesa-ovalado-liso/centro-mesa-ovalado-liso-01.jpg?v=2",
      "img/centro-mesa-ovalado-liso/centro-mesa-ovalado-liso-02.jpg?v=2",
      "img/centro-mesa-ovalado-liso/centro-mesa-ovalado-liso-03.jpg?v=2",
      "img/centro-mesa-ovalado-liso/centro-mesa-ovalado-liso-04.jpg?v=2",
      "img/centro-mesa-ovalado-liso/centro-mesa-ovalado-liso-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Dorado": 4,
      "Gris": 3,
      "Transparente": 1
    }
  },
  {
    "id": "centro-mesa-conico-franjas",
    "sku": "CEN-010",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cónico Vetas",
    "price": 320000,
    "size": "Diámetro sup. 42 cm × diámetro inf. 10 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Transparente",
      "Gris"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-conico-franjas/centro-mesa-conico-franjas-01.jpg?v=2",
      "img/centro-mesa-conico-franjas/centro-mesa-conico-franjas-02.jpg?v=2",
      "img/centro-mesa-conico-franjas/centro-mesa-conico-franjas-03.jpg?v=2",
      "img/centro-mesa-conico-franjas/centro-mesa-conico-franjas-04.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Gris": 0,
      "Transparente": 2
    }
  },
  {
    "id": "florero-triptico",
    "sku": "FLO-001",
    "cat": "floreros",
    "name": "Florero Tríptico",
    "price": 184000,
    "size": "23 cm largo × 14 cm alto × 11 cm fondo (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Rosa",
      "Gris",
      "Azul",
      "Verde",
      "Dorado",
      "Ámbar"
    ],
    "uses": "Flores, hojas.",
    "images": [
      "img/florero-triptico/florero-triptico-01.jpg?v=4",
      "img/florero-triptico/florero-triptico-02.jpg?v=4",
      "img/florero-triptico/florero-triptico-03.jpg?v=4",
      "img/florero-triptico/florero-triptico-04.jpg?v=4",
      "img/florero-triptico/florero-triptico-05.jpg?v=4",
      "img/florero-triptico/florero-triptico-06.jpg?v=4",
      "img/florero-triptico/florero-triptico-07.jpg?v=1"
    ],
    "colorImages": {
      "Transparente": 0,
      "Rosa": 1,
      "Gris": 2,
      "Azul": 3,
      "Verde": 4,
      "Dorado": 5,
      "Ámbar": 6
    }
  },
  {
    "id": "florero-alto-irregular",
    "sku": "FLO-002",
    "cat": "floreros",
    "name": "Florero Alto Irregular",
    "price": 295000,
    "size": "24 cm alto × 20 cm diámetro sup. × 9 cm diámetro inf.",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Azul",
      "Gris",
      "Transparente",
      "Oro Rosa",
      "Ámbar"
    ],
    "uses": "Florero, objeto decorativo.",
    "images": [
      "img/florero-alto-irregular/florero-alto-irregular-01.jpg?v=4",
      "img/florero-alto-irregular/florero-alto-irregular-02.jpg?v=4",
      "img/florero-alto-irregular/florero-alto-irregular-03.jpg?v=4",
      "img/florero-alto-irregular/florero-alto-irregular-04.jpg?v=4",
      "img/florero-alto-irregular/florero-alto-irregular-05.jpg?v=2",
      "img/florero-alto-irregular/florero-alto-irregular-06.jpg?v=1"
    ],
    "colorImages": {
      "Verde": 0,
      "Transparente": 1,
      "Azul": 2,
      "Gris": 3,
      "Oro Rosa": 4,
      "Ámbar": 5
    }
  },
  {
    "id": "florero-irregular-boca-ancha",
    "sku": "FLO-003",
    "cat": "floreros",
    "name": "Florero Ondas",
    "price": 305000,
    "size": "26 cm alto × 25 cm diámetro sup. × 9 cm diámetro inf.",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Verde",
      "Transparente",
      "Gris"
    ],
    "uses": "Florero, pieza decorativa.",
    "images": [
      "img/florero-irregular-boca-ancha/florero-irregular-boca-ancha-01.jpg?v=2",
      "img/florero-irregular-boca-ancha/florero-irregular-boca-ancha-02.jpg?v=2",
      "img/florero-irregular-boca-ancha/florero-irregular-boca-ancha-03.jpg?v=2",
      "img/florero-irregular-boca-ancha/florero-irregular-boca-ancha-04.jpg?v=2",
      "img/florero-irregular-boca-ancha/florero-irregular-boca-ancha-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 3,
      "Gris": 1,
      "Transparente": 0,
      "Verde": 2
    }
  },
  {
    "id": "florero-diptico",
    "sku": "FLO-004",
    "cat": "floreros",
    "name": "Díptico",
    "price": 58000,
    "size": "14 cm alto × 18 cm largo × 9 cm fondo (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Transparente",
      "Rosa",
      "Gris",
      "Azul"
    ],
    "uses": "Flores, hojas, espigas.",
    "images": [
      "img/florero-diptico/florero-diptico-01.jpg?v=2",
      "img/florero-diptico/florero-diptico-02.jpg?v=2",
      "img/florero-diptico/florero-diptico-03.jpg?v=2",
      "img/florero-diptico/florero-diptico-04.jpg?v=3",
      "img/florero-diptico/florero-diptico-05.jpg?v=3"
    ],
    "colorImages": {
      "Rosa": 0,
      "Transparente": 1,
      "Verde": 2,
      "Gris": 3,
      "Azul": 4
    }
  },
  {
    "id": "mini-florero",
    "sku": "FLO-005",
    "cat": "floreros",
    "name": "Mini Florero",
    "price": 69000,
    "size": "12 cm alto × 10 cm diámetro sup. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Transparente",
      "Gris",
      "Azul"
    ],
    "uses": "Flores, hojas, mini plantas.",
    "images": [
      "img/mini-florero/mini-florero-01.jpg?v=3",
      "img/mini-florero/mini-florero-02.jpg?v=2",
      "img/mini-florero/mini-florero-03.jpg?v=2",
      "img/mini-florero/mini-florero-04.jpg?v=2"
    ],
    "colorImages": {
      "Gris": 1,
      "Transparente": 3,
      "Verde": 2,
      "Azul": 0
    }
  },
  {
    "id": "micro-vaso",
    "sku": "FLO-009",
    "cat": "floreros",
    "name": "Micro Vaso",
    "price": 52000,
    "size": "8 cm alto × 14 cm diámetro sup. × 6 cm diámetro inf. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Gris",
      "Azul",
      "Transparente"
    ],
    "uses": "Flores, hojas, mini plantas, velas flotantes.",
    "images": [
      "img/micro-vaso/micro-vaso-01.jpg?v=1",
      "img/micro-vaso/micro-vaso-02.jpg?v=1",
      "img/micro-vaso/micro-vaso-03.jpg?v=1",
      "img/micro-vaso/micro-vaso-04.jpg?v=1"
    ],
    "colorImages": {
      "Verde": 0,
      "Gris": 1,
      "Azul": 2,
      "Transparente": 3
    }
  },
  {
    "id": "vaso-florero",
    "sku": "FLO-006",
    "cat": "floreros",
    "name": "Vaso Florero",
    "price": 105000,
    "size": "22 cm alto × 12 cm diámetro sup. × 8 cm diámetro inf. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Gris",
      "Transparente",
      "Azul"
    ],
    "uses": "Florero, pieza decorativa.",
    "images": [
      "img/vaso-florero/vaso-florero-01.jpg?v=3",
      "img/vaso-florero/vaso-florero-02.jpg?v=3",
      "img/vaso-florero/vaso-florero-03.jpg?v=3",
      "img/vaso-florero/vaso-florero-04.jpg?v=3",
      "img/vaso-florero/vaso-florero-05.jpg?v=3"
    ],
    "colorImages": {
      "Verde": 1,
      "Gris": 2,
      "Transparente": 3,
      "Azul": 4
    }
  },
  {
    "id": "vaso-ondas",
    "sku": "FLO-007",
    "cat": "floreros",
    "name": "Vaso Ondas",
    "price": 98000,
    "size": "17 cm alto × 15 cm diámetro sup. × 6 cm diámetro inf. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Gris",
      "Verde",
      "Azul"
    ],
    "uses": "Flores, hojas, ramas.",
    "images": [
      "img/vaso-ondas/vaso-ondas-01.jpg?v=1",
      "img/vaso-ondas/vaso-ondas-02.jpg?v=1",
      "img/vaso-ondas/vaso-ondas-03.jpg?v=1",
      "img/vaso-ondas/vaso-ondas-04.jpg?v=1"
    ],
    "colorImages": {
      "Transparente": 0,
      "Gris": 1,
      "Verde": 2,
      "Azul": 3
    }
  },
  {
    "id": "mini-vaso-ondas",
    "sku": "FLO-008",
    "cat": "floreros",
    "name": "Mini Vaso Ondas",
    "price": 58000,
    "size": "13 cm alto × 14 cm diámetro sup. × 6 cm diámetro inf. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Verde",
      "Azul",
      "Gris"
    ],
    "uses": "Flores, hojas, mini plantas.",
    "images": [
      "img/mini-vaso-ondas/mini-vaso-ondas-01.jpg?v=1",
      "img/mini-vaso-ondas/mini-vaso-ondas-02.jpg?v=1",
      "img/mini-vaso-ondas/mini-vaso-ondas-03.jpg?v=1",
      "img/mini-vaso-ondas/mini-vaso-ondas-04.jpg?v=1"
    ],
    "colorImages": {
      "Transparente": 0,
      "Verde": 1,
      "Azul": 2,
      "Gris": 3
    }
  },
  {
    "id": "solitario-circular",
    "sku": "SOL-001",
    "cat": "solitarios",
    "name": "Solitario Circular",
    "price": 90000,
    "size": "Diámetro 17 cm",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Gris",
      "Amarillo",
      "Verde agua",
      "Azul"
    ],
    "uses": "Flores, hojas, espigas.",
    "images": [
      "img/solitario-circular/solitario-circular-01.jpg?v=3",
      "img/solitario-circular/solitario-circular-02.jpg?v=3",
      "img/solitario-circular/solitario-circular-03.jpg?v=3",
      "img/solitario-circular/solitario-circular-04.jpg?v=3",
      "img/solitario-circular/solitario-circular-05.jpg?v=3",
      "img/solitario-circular/solitario-circular-06.jpg?v=3",
      "img/solitario-circular/solitario-circular-07.jpg?v=3"
    ],
    "colorImages": {
      "Transparente": 2,
      "Gris": 3,
      "Amarillo": 4,
      "Verde agua": 5,
      "Azul": 6
    }
  },
  {
    "id": "solitario-guitarra",
    "sku": "SOL-002",
    "cat": "solitarios",
    "name": "Solitario Guitarra",
    "price": 90000,
    "size": "18.5 cm alto × 14 cm ancho (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Verde",
      "Amarillo",
      "Gris",
      "Transparente",
      "Rosado"
    ],
    "uses": "Flores, hojas, espigas.",
    "images": [
      "img/solitario-guitarra/solitario-guitarra-01.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-02.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-03.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-04.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-05.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-06.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-07.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-08.jpg?v=3",
      "img/solitario-guitarra/solitario-guitarra-09.jpg?v=3"
    ],
    "colorImages": {
      "Azul": 2,
      "Verde": 3,
      "Amarillo": 5,
      "Gris": 6,
      "Transparente": 7,
      "Rosado": 8
    }
  },
  {
    "id": "solitario-teja",
    "sku": "SOL-003",
    "cat": "solitarios",
    "name": "Solitario Teja",
    "price": 90000,
    "size": "17 cm alto × 17 cm ancho",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Gris",
      "Verde",
      "Azul",
      "Dorado",
      "Cobre"
    ],
    "uses": "Flores, hojas, espigas.",
    "images": [
      "img/solitario-teja/solitario-teja-01.jpg?v=2",
      "img/solitario-teja/solitario-teja-02.jpg?v=2",
      "img/solitario-teja/solitario-teja-03.jpg?v=2",
      "img/solitario-teja/solitario-teja-04.jpg?v=2",
      "img/solitario-teja/solitario-teja-05.jpg?v=2",
      "img/solitario-teja/solitario-teja-06.jpg?v=2",
      "img/solitario-teja/solitario-teja-07.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 3,
      "Cobre": 1,
      "Dorado": 4,
      "Gris": 6,
      "Transparente": 2,
      "Verde": 0
    }
  },
  {
    "id": "porta-plantas-individual",
    "sku": "PPN-001",
    "cat": "porta-plantas",
    "name": "Porta Plantas Individual",
    "price": 108000,
    "size": "13 cm alto × 14 cm diámetro sup. × 9 cm diámetro inf. (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Gris",
      "Verde"
    ],
    "uses": "Orquídeas, velas, plantas, flores.",
    "images": [
      "img/porta-plantas-individual/porta-plantas-individual-01.jpg?v=2",
      "img/porta-plantas-individual/porta-plantas-individual-02.jpg?v=2",
      "img/porta-plantas-individual/porta-plantas-individual-03.jpg?v=2",
      "img/porta-plantas-individual/porta-plantas-individual-04.jpg?v=2",
      "img/porta-plantas-individual/porta-plantas-individual-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 3,
      "Gris": 0,
      "Transparente": 1,
      "Verde": 2
    }
  },
  {
    "id": "porta-plantas-doble",
    "sku": "PPN-002",
    "cat": "porta-plantas",
    "name": "Porta Plantas Doble",
    "price": 190000,
    "size": "14 cm alto × 30 cm largo × 16 cm ancho (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Azul",
      "Transparente",
      "Gris"
    ],
    "uses": "Plantas, velas, flores.",
    "images": [
      "img/porta-plantas-doble/porta-plantas-doble-01.jpg?v=2",
      "img/porta-plantas-doble/porta-plantas-doble-02.jpg?v=2",
      "img/porta-plantas-doble/porta-plantas-doble-03.jpg?v=2",
      "img/porta-plantas-doble/porta-plantas-doble-04.jpg?v=2",
      "img/porta-plantas-doble/porta-plantas-doble-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Gris": 3,
      "Transparente": 4,
      "Verde": 0
    }
  },
  {
    "id": "porta-plantas-triple",
    "sku": "PPN-003",
    "cat": "porta-plantas",
    "name": "Porta Plantas Triple",
    "price": 270000,
    "size": "14 cm alto × 44 cm largo × 16 cm ancho (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Gris"
    ],
    "uses": "Plantas, velas, flores.",
    "images": [
      "img/porta-plantas-triple/porta-plantas-triple-01.jpg?v=2",
      "img/porta-plantas-triple/porta-plantas-triple-02.jpg?v=2",
      "img/porta-plantas-triple/porta-plantas-triple-03.jpg?v=2",
      "img/porta-plantas-triple/porta-plantas-triple-04.jpg?v=2",
      "img/porta-plantas-triple/porta-plantas-triple-05.jpg?v=2"
    ],
    "colorImages": {
      "Gris": 4,
      "Verde": 0
    }
  },
  {
    "id": "porta-matera",
    "sku": "PPN-004",
    "cat": "porta-plantas",
    "name": "Porta Matera Versátil",
    "price": 295000,
    "size": "22 cm alto × 25 cm diámetro sup. × 15 cm diámetro inf.",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde",
      "Azul",
      "Gris",
      "Transparente",
      "Gris y dorado"
    ],
    "uses": "Florero, champañera, hielera, porta matera.",
    "images": [
      "img/porta-matera/porta-matera-01.jpg?v=4",
      "img/porta-matera/porta-matera-02.jpg?v=4",
      "img/porta-matera/porta-matera-03.jpg?v=4",
      "img/porta-matera/porta-matera-04.jpg?v=4",
      "img/porta-matera/porta-matera-05.jpg?v=4",
      "img/porta-matera/porta-matera-06.jpg?v=4",
      "img/porta-matera/porta-matera-07.jpg?v=4",
      "img/porta-matera/porta-matera-08.jpg?v=4",
      "img/porta-matera/porta-matera-09.jpg?v=4",
      "img/porta-matera/porta-matera-10.jpg?v=4"
    ],
    "colorImages": {
      "Verde": 0,
      "Azul": 1,
      "Gris": 6,
      "Transparente": 2,
      "Gris y dorado": 3
    }
  },
  {
    "id": "porta-pasabocas-doble",
    "sku": "PED-001",
    "cat": "pedestales",
    "name": "Porta Pasabocas Doble",
    "price": 160000,
    "size": "Diámetro inf. 25 cm × diámetro sup. 20 cm × 25 cm alto",
    "materials": "Vidrio y metal — vitrofusión",
    "colors": [
      "Azul rey",
      "Verde",
      "Gris"
    ],
    "uses": "Pasabocas, muffins, galletas.",
    "images": [
      "img/porta-pasabocas-doble/porta-pasabocas-doble-01.jpg?v=2",
      "img/porta-pasabocas-doble/porta-pasabocas-doble-02.jpg?v=2",
      "img/porta-pasabocas-doble/porta-pasabocas-doble-03.jpg?v=2",
      "img/porta-pasabocas-doble/porta-pasabocas-doble-04.jpg?v=2",
      "img/porta-pasabocas-doble/porta-pasabocas-doble-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul rey": 3,
      "Gris": 4,
      "Verde": 2
    }
  },
  {
    "id": "plato-postre",
    "sku": "VAJ-001",
    "cat": "vajilla",
    "name": "Plato Postre",
    "price": 38000,
    "size": "20 × 20 cm",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Gris"
    ],
    "uses": "Postre, quesos, panes, pasabocas.",
    "images": [
      "img/plato-postre/plato-postre-01.jpg?v=2",
      "img/plato-postre/plato-postre-02.jpg?v=2",
      "img/plato-postre/plato-postre-03.jpg?v=2",
      "img/plato-postre/plato-postre-04.jpg?v=2",
      "img/plato-postre/plato-postre-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Gris": 4,
      "Transparente": 2
    }
  },
  {
    "id": "plato-ensalada",
    "sku": "VAJ-002",
    "cat": "vajilla",
    "name": "Plato Ensalada",
    "price": 48000,
    "size": "25 × 25 cm",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Gris"
    ],
    "uses": "Ensalada, quesos, panes.",
    "images": [
      "img/plato-ensalada/plato-ensalada-01.jpg?v=2",
      "img/plato-ensalada/plato-ensalada-02.jpg?v=2",
      "img/plato-ensalada/plato-ensalada-03.jpg?v=2",
      "img/plato-ensalada/plato-ensalada-04.jpg?v=2",
      "img/plato-ensalada/plato-ensalada-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Gris": 3,
      "Transparente": 0
    }
  },
  {
    "id": "plato-cena",
    "sku": "VAJ-003",
    "cat": "vajilla",
    "name": "Plato Principal",
    "price": 58000,
    "size": "33 × 33 cm",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Gris"
    ],
    "uses": "Cena, pasabocas.",
    "images": [
      "img/plato-cena/plato-cena-01.jpg?v=2",
      "img/plato-cena/plato-cena-02.jpg?v=2",
      "img/plato-cena/plato-cena-03.jpg?v=2",
      "img/plato-cena/plato-cena-04.jpg?v=2",
      "img/plato-cena/plato-cena-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 0,
      "Gris": 1,
      "Transparente": 3
    }
  },
  {
    "id": "pedestal-repostero",
    "sku": "PED-002",
    "cat": "pedestales",
    "name": "Pedestal Repostero",
    "price": 230000,
    "size": "Diámetro 34 × 34 cm × 14 cm alto (aprox)",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Azul",
      "Amarillo"
    ],
    "uses": "Pasabocas, panes, cupcakes, tortas, galletas, tablas de quesos, pizza.",
    "images": [
      "img/pedestal-repostero/pedestal-repostero-01.jpg?v=2",
      "img/pedestal-repostero/pedestal-repostero-02.jpg?v=2",
      "img/pedestal-repostero/pedestal-repostero-03.jpg?v=2",
      "img/pedestal-repostero/pedestal-repostero-04.jpg?v=2",
      "img/pedestal-repostero/pedestal-repostero-05.jpg?v=2"
    ],
    "colorImages": {
      "Amarillo": 1,
      "Azul": 2,
      "Transparente": 0
    }
  },
  {
    "id": "portavasos-cuadrados",
    "sku": "PVS-001",
    "cat": "portavasos",
    "name": "Porta Vasos Vetas",
    "price": 25000,
    "size": "11 × 11 cm",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Transparente",
      "Gris"
    ],
    "uses": "Portavasos, jabonera, porta velas.",
    "images": [
      "img/portavasos-cuadrados/portavasos-cuadrados-01.jpg?v=3",
      "img/portavasos-cuadrados/portavasos-cuadrados-02.jpg?v=3",
      "img/portavasos-cuadrados/portavasos-cuadrados-03.jpg?v=3",
      "img/portavasos-cuadrados/portavasos-cuadrados-04.jpg?v=3",
      "img/portavasos-cuadrados/portavasos-cuadrados-05.jpg?v=3"
    ],
    "colorImages": {
      "Azul": 1,
      "Transparente": 2,
      "Gris": 3
    }
  },
  {
    "id": "centro-mesa-conico",
    "sku": "CEN-011",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Cónico",
    "price": 300000,
    "size": "Diámetro sup. 42 cm × diámetro inf. 10 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Verde",
      "Azul",
      "Gris"
    ],
    "uses": "Frutero, centro de mesa, objeto decorativo.",
    "images": [
      "img/centro-mesa-conico/centro-mesa-conico-01.jpg?v=2",
      "img/centro-mesa-conico/centro-mesa-conico-02.jpg?v=2",
      "img/centro-mesa-conico/centro-mesa-conico-03.jpg?v=2",
      "img/centro-mesa-conico/centro-mesa-conico-04.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 2,
      "Gris": 3,
      "Transparente": 0,
      "Verde": 1
    }
  },
  {
    "id": "centro-mesa-marea",
    "sku": "CEN-012",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Marea",
    "price": 360000,
    "size": "Diámetro 48 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Dorado",
      "Gris",
      "Transparente",
      "Verde",
      "Ámbar"
    ],
    "uses": "Frutero, centro de mesa, objeto de diseño decorativo.",
    "images": [
      "img/centro-mesa-marea/centro-mesa-marea-01.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-02.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-03.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-04.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-05.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-06.jpg?v=2",
      "img/centro-mesa-marea/centro-mesa-marea-07.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 3,
      "Dorado": 2,
      "Gris": 4,
      "Transparente": 0,
      "Verde": 1,
      "Ámbar": 6
    }
  },
  {
    "id": "centro-mesa-folia",
    "sku": "CEN-013",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Folia",
    "price": 350000,
    "size": "Diámetro 48 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Gris",
      "Transparente",
      "Verde agua"
    ],
    "uses": "Frutero, centro de mesa, objeto de diseño decorativo.",
    "images": [
      "img/centro-mesa-folia/centro-mesa-folia-01.jpg?v=2",
      "img/centro-mesa-folia/centro-mesa-folia-02.jpg?v=2",
      "img/centro-mesa-folia/centro-mesa-folia-03.jpg?v=2",
      "img/centro-mesa-folia/centro-mesa-folia-04.jpg?v=2",
      "img/centro-mesa-folia/centro-mesa-folia-05.jpg?v=2"
    ],
    "colorImages": {
      "Azul": 1,
      "Gris": 3,
      "Transparente": 0,
      "Verde agua": 2
    }
  },
  {
    "id": "bandeja-vetas",
    "sku": "BAN-005",
    "cat": "bandejas",
    "name": "Bandeja Vetas",
    "price": 290000,
    "size": "54 cm largo × 38 cm ancho × 9 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Transparente",
      "Gris",
      "Verde",
      "Azul"
    ],
    "uses": "Para servir, centro de mesa, pieza decorativa.",
    "images": [
      "img/bandeja-vetas/bandeja-vetas-01.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-02.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-03.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-04.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-05.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-06.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-07.jpg?v=3",
      "img/bandeja-vetas/bandeja-vetas-08.jpg",
      "img/bandeja-vetas/bandeja-vetas-09.jpg",
      "img/bandeja-vetas/bandeja-vetas-10.jpg"
    ],
    "colorImages": {
      "Transparente": 0,
      "Gris": 1,
      "Verde": 2,
      "Azul": 3
    }
  },
  {
    "id": "bandeja-folia-hoja",
    "sku": "CEN-017",
    "cat": "centros-mesa",
    "name": "Folia",
    "price": 340000,
    "size": "65 cm largo × 40 cm ancho",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Azul",
      "Gris",
      "Transparente",
      "Verde agua",
      "Verde"
    ],
    "uses": "Para servir, centro de mesa, pieza decorativa.",
    "images": [
      "img/bandeja-folia-hoja/bandeja-folia-hoja-01.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-02.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-03.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-04.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-05.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-06.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-07.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-08.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-09.jpg?v=2",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-10.jpg",
      "img/bandeja-folia-hoja/bandeja-folia-hoja-11.jpg"
    ],
    "colorImages": {
      "Azul": 7,
      "Gris": 0,
      "Transparente": 6,
      "Verde agua": 3,
      "Verde": 4
    }
  },
  {
    "id": "centro-mesa-huella",
    "sku": "CEN-018",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Huella",
    "price": 190000,
    "size": "Diámetro sup. 34 cm × 11 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde agua",
      "Ámbar"
    ],
    "uses": "Frutero, centro de mesa, objeto de diseño decorativo.",
    "images": [
      "img/centro-mesa-huella/centro-mesa-huella-01.jpg?v=1",
      "img/centro-mesa-huella/centro-mesa-huella-02.jpg?v=1",
      "img/centro-mesa-huella/centro-mesa-huella-03.jpg?v=1",
      "img/centro-mesa-huella/centro-mesa-huella-04.jpg?v=1",
      "img/centro-mesa-huella/centro-mesa-huella-05.jpg?v=1"
    ],
    "colorImages": {
      "Verde agua": 0,
      "Ámbar": 1
    }
  },
  {
    "id": "centro-mesa-huella-xl",
    "sku": "CEN-019",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Huella XL",
    "price": 310000,
    "size": "Diámetro sup. 42 cm × 12 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde agua",
      "Ámbar"
    ],
    "uses": "Frutero, centro de mesa, objeto de diseño decorativo.",
    "images": [
      "img/centro-mesa-huella-xl/centro-mesa-huella-xl-01.jpg?v=1",
      "img/centro-mesa-huella-xl/centro-mesa-huella-xl-02.jpg?v=1",
      "img/centro-mesa-huella-xl/centro-mesa-huella-xl-03.jpg?v=1",
      "img/centro-mesa-huella-xl/centro-mesa-huella-xl-04.jpg?v=1",
      "img/centro-mesa-huella-xl/centro-mesa-huella-xl-05.jpg?v=1"
    ],
    "colorImages": {
      "Verde agua": 0,
      "Ámbar": 1
    }
  },
  {
    "id": "batea-pliegues",
    "sku": "CEN-020",
    "cat": "centros-mesa",
    "name": "Batea Pliegues",
    "price": 410000,
    "size": "68 cm largo × 58 cm ancho × 5 cm alto",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Verde agua",
      "Ámbar"
    ],
    "uses": "Centro de mesa, frutero, pieza decorativa.",
    "images": [
      "img/batea-pliegues/batea-pliegues-01.jpg?v=1",
      "img/batea-pliegues/batea-pliegues-02.jpg?v=1",
      "img/batea-pliegues/batea-pliegues-03.jpg?v=1",
      "img/batea-pliegues/batea-pliegues-04.jpg?v=1",
      "img/batea-pliegues/batea-pliegues-05.jpg?v=1"
    ],
    "colorImages": {
      "Verde agua": 0,
      "Ámbar": 1
    }
  },
  {
    "id": "lampara-triada",
    "sku": "LAM-007",
    "cat": "lamparas",
    "name": "Lámpara Triada",
    "price": 1970000,
    "size": "Diámetro sup. 52 cm × 38 cm alto · piezas de vidrio de 16 cm alto × 8 cm ancho",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Ámbar"
    ],
    "uses": "Luz colgante de autor para comedor, sala o un rincón especial.",
    "images": [
      "img/lampara-triada/lampara-triada-01.jpg?v=1",
      "img/lampara-triada/lampara-triada-02.jpg?v=1",
      "img/lampara-triada/lampara-triada-03.jpg?v=1"
    ],
    "colorImages": {
      "Ámbar": 0
    }
  },
  {
    "id": "candelabro-arco",
    "sku": "CAN-001",
    "cat": "candelabros",
    "name": "Candelabro Arco",
    "price": 118000,
    "size": "28 cm largo × 9 cm alto × 14 cm fondo",
    "materials": "Vidrio — vitrofusión",
    "colors": [
      "Ámbar"
    ],
    "uses": "Porta vela para la mesa o un rincón especial. Precio por unidad.",
    "images": [
      "img/candelabro-arco/candelabro-arco-01.jpg?v=1",
      "img/candelabro-arco/candelabro-arco-02.jpg?v=1",
      "img/candelabro-arco/candelabro-arco-03.jpg?v=1",
      "img/candelabro-arco/candelabro-arco-04.jpg?v=1",
      "img/candelabro-arco/candelabro-arco-05.jpg?v=1"
    ],
    "colorImages": {
      "Ámbar": 0
    }
  },
  {
    "id": "candelabro-manta",
    "sku": "CAN-002",
    "cat": "candelabros",
    "name": "Candelabro Manta",
    "price": 98000,
    "size": "14 cm ancho × 16 cm fondo × 9 cm alto",
    "materials": "Vidrio · vitrofusión",
    "colors": ["Transparente", "Ámbar", "Verde agua"],
    "uses": "Porta vela para la mesa o un rincón especial. Precio por unidad.",
    "images": [
      "img/candelabro-manta/candelabro-manta-01.jpg",
      "img/candelabro-manta/candelabro-manta-02.jpg",
      "img/candelabro-manta/candelabro-manta-03.jpg",
      "img/candelabro-manta/candelabro-manta-04.jpg",
      "img/candelabro-manta/candelabro-manta-05.jpg"
    ],
    "colorImages": {"Transparente": 0, "Ámbar": 1, "Verde agua": 2}
  },
  {
    "id": "bandeja-folia-hoja-xl",
    "sku": "CEN-021",
    "cat": "centros-mesa",
    "name": "Folia XL",
    "price": 480000,
    "size": "90 cm largo × 40 cm ancho",
    "materials": "Vidrio · vitrofusión",
    "colors": ["Ámbar", "Gris"],
    "uses": "Bandeja en forma de hoja para el centro de una mesa larga: frutas, quesos o flores.",
    "images": [
      "img/bandeja-folia-hoja-xl/bandeja-folia-hoja-xl-01.jpg",
      "img/bandeja-folia-hoja-xl/bandeja-folia-hoja-xl-02.jpg",
      "img/bandeja-folia-hoja-xl/bandeja-folia-hoja-xl-03.jpg",
      "img/bandeja-folia-hoja-xl/bandeja-folia-hoja-xl-04.jpg"
    ],
    "colorImages": {"Ámbar": 0, "Gris": 2}
  },
  {
    "id": "centro-mesa-esfera",
    "sku": "CEN-022",
    "cat": "centros-mesa",
    "name": "Centro de Mesa Esfera",
    "price": 350000,
    "size": "Diámetro 48 cm × 12 cm alto",
    "materials": "Vidrio · vitrofusión",
    "colors": ["Azul", "Verde agua"],
    "uses": "Centro de mesa redondo para frutas o piezas de la mesa. Cada pieza es única.",
    "images": [
      "img/centro-mesa-esfera/centro-mesa-esfera-01.jpg",
      "img/centro-mesa-esfera/centro-mesa-esfera-02.jpg",
      "img/centro-mesa-esfera/centro-mesa-esfera-03.jpg"
    ],
    "colorImages": {"Azul": 0, "Verde agua": 1}
  }
];







const FELIPE_IMGS=["img/felipe/felipe-01.jpg", "img/felipe/felipe-02.jpg", "img/felipe/felipe-03.jpg", "img/felipe/felipe-04.jpg", "img/felipe/felipe-05.jpg", "img/felipe/felipe-06.jpg", "img/felipe/felipe-07.jpg", "img/felipe/felipe-08.jpg", "img/felipe/felipe-09.jpg", "img/felipe/felipe-10.jpg", "img/felipe/felipe-11.jpg", "img/felipe/felipe-12.jpg", "img/felipe/felipe-13.jpg", "img/felipe/felipe-14.jpg", "img/felipe/felipe-15.jpg", "img/felipe/felipe-16.jpg", "img/felipe/felipe-17.jpg", "img/felipe/felipe-18.jpg", "img/felipe/felipe-19.jpg", "img/felipe/felipe-20.jpg", "img/felipe/felipe-21.jpg", "img/felipe/felipe-22.jpg", "img/felipe/felipe-23.jpg", "img/felipe/felipe-24.jpg", "img/felipe/felipe-25.jpg", "img/felipe/felipe-26.jpg", "img/felipe/felipe-27.jpg", "img/felipe/felipe-28.jpg", "img/felipe/felipe-29.jpg", "img/felipe/felipe-30.jpg", "img/felipe/felipe-31.jpg", "img/felipe/felipe-32.jpg", "img/felipe/felipe-33.jpg", "img/felipe/felipe-34.jpg", "img/felipe/felipe-35.jpg", "img/felipe/felipe-36.jpg", "img/felipe/felipe-37.jpg", "img/felipe/felipe-38.jpg", "img/felipe/felipe-39.jpg", "img/felipe/felipe-40.jpg", "img/felipe/felipe-41.jpg", "img/felipe/felipe-42.jpg", "img/felipe/felipe-43.jpg", "img/felipe/felipe-44.jpg", "img/felipe/felipe-45.jpg", "img/felipe/felipe-46.jpg", "img/felipe/felipe-47.jpg", "img/felipe/felipe-48.jpg", "img/felipe/felipe-49.jpg", "img/felipe/felipe-50.jpg", "img/felipe/felipe-51.jpg", "img/felipe/felipe-52.jpg", "img/felipe/felipe-53.jpg", "img/felipe/felipe-54.jpg", "img/felipe/felipe-55.jpg", "img/felipe/felipe-56.jpg", "img/felipe/felipe-57.jpg", "img/felipe/felipe-58.jpg", "img/felipe/felipe-59.jpg", "img/felipe/felipe-60.jpg", "img/felipe/felipe-61.jpg", "img/felipe/felipe-62.jpg", "img/felipe/felipe-63.jpg", "img/felipe/felipe-64.jpg", "img/felipe/felipe-65.jpg", "img/felipe/felipe-66.jpg", "img/felipe/felipe-67.jpg", "img/felipe/felipe-68.jpg", "img/felipe/felipe-69.jpg", "img/felipe/felipe-70.jpg", "img/felipe/felipe-71.jpg", "img/felipe/felipe-72.jpg", "img/felipe/felipe-73.jpg", "img/felipe/felipe-74.jpg", "img/felipe/felipe-75.jpg", "img/felipe/felipe-76.jpg", "img/felipe/felipe-77.jpg", "img/felipe/felipe-78.jpg", "img/felipe/felipe-79.jpg", "img/felipe/felipe-80.jpg", "img/felipe/felipe-81.jpg", "img/felipe/felipe-82.jpg", "img/felipe/felipe-83.jpg", "img/felipe/felipe-84.jpg", "img/felipe/felipe-85.jpg", "img/felipe/felipe-86.jpg", "img/felipe/felipe-87.jpg", "img/felipe/felipe-88.jpg", "img/felipe/felipe-89.jpg", "img/felipe/felipe-90.jpg", "img/felipe/felipe-91.jpg", "img/felipe/felipe-92.jpg", "img/felipe/felipe-93.jpg", "img/felipe/felipe-94.jpg", "img/felipe/felipe-95.jpg", "img/felipe/felipe-96.jpg", "img/felipe/felipe-97.jpg", "img/felipe/felipe-98.jpg", "img/felipe/felipe-99.jpg", "img/felipe/felipe-100.jpg", "img/felipe/felipe-101.jpg", "img/felipe/felipe-102.jpg", "img/felipe/felipe-103.jpg", "img/felipe/felipe-104.jpg", "img/felipe/felipe-105.jpg", "img/felipe/felipe-106.jpg", "img/felipe/felipe-107.jpg", "img/felipe/felipe-108.jpg", "img/felipe/felipe-109.jpg", "img/felipe/felipe-110.jpg", "img/felipe/felipe-111.jpg", "img/felipe/felipe-112.jpg", "img/felipe/felipe-113.jpg", "img/felipe/felipe-114.jpg", "img/felipe/felipe-115.jpg", "img/felipe/felipe-116.jpg", "img/felipe/felipe-117.jpg", "img/felipe/felipe-118.jpg", "img/felipe/felipe-119.jpg", "img/felipe/felipe-120.jpg", "img/felipe/felipe-121.jpg", "img/felipe/felipe-122.jpg", "img/felipe/felipe-123.jpg", "img/felipe/felipe-124.jpg", "img/felipe/felipe-125.jpg"];
const CATEGORIES=[["lamparas", "Lámparas"], ["bandejas", "Bandejas"], ["centros-mesa", "Centros de Mesa"], ["floreros", "Floreros"], ["solitarios", "Solitarios"], ["porta-plantas", "Porta Plantas"], ["vajilla", "Vajilla"], ["pedestales", "Pedestales"], ["candelabros", "Candelabros"], ["portavasos", "Portavasos"]];
const SILHOUETTES={"lamparas": "img/silhouettes/lamparas.png", "bandejas": "img/silhouettes/bandejas.png", "centros-mesa": "img/silhouettes/centros-mesa.png", "floreros": "img/silhouettes/floreros.png", "solitarios": "img/silhouettes/solitarios.png", "porta-plantas": "img/silhouettes/porta-plantas.png", "vajilla": "img/silhouettes/vajilla.png", "pedestales": "img/silhouettes/pedestales.png", "candelabros": "img/silhouettes/candelabros.png","portavasos": "img/silhouettes/portavasos.png"};


// ============================================================================
//  BLACK FRIDAY · interruptor UNICO de la campana (cliente)
//  ---------------------------------------------------------------------------
//  INICIO AUTOMATICO:   desde:"2026-11-27T01:00:00-05:00" (viernes 27-nov,
//                       1:00 a. m. hora de Colombia). Antes de esa hora el
//                       sitio se ve como siempre (precio de lista, sin BF).
//                       El MISMO instante va en el servidor (BF_DESDE o la
//                       variable BLACK_FRIDAY_DESDE). El servidor manda: si el
//                       reloj del celular esta mal, el checkout no abre Wompi
//                       cuando el cobro seria mayor que lo mostrado.
//  Apagar la campana:   activo:false   (y en el servidor BLACK_FRIDAY_ACTIVO=0)
//  Cambiar el %:        pct:NN         (y PCT_BLACK_FRIDAY en el servidor)
//  Fecha de fin:        hasta:"AAAA-MM-DDTHH:MM:SS-05:00" o null (sin fecha).
//                       No se inventa: la pone Ricardo/Felipe cuando la decidan.
//  acumulaCodigo:false  regla de Ricardo: los descuentos NUNCA se acumulan; en
//                       un pedido rige uno solo (ver fvResumen mas abajo).
//
//  REDONDEO (identico en fv-functions/netlify/functions/lib/catalogo-precios.js):
//    final = Math.round(lista * (100 - pct) / 1000) * 10
//    -> pesos COP enteros, multiplo de 10, mitad hacia arriba. Con los precios
//       actuales (todos multiplos de $1.000) y pct=15 el resultado es EXACTO
//       (lista x 0,85 ya es multiplo de $850), asi que el redondeo no mueve
//       ni un peso; solo protege si algun dia entra un precio "raro".
//    El descuento se aplica POR UNIDAD y luego se multiplica por la cantidad:
//    subtotal = suma(final x qty). El envio se calcula sobre ese subtotal.
//
//  Ley 1480: el precio tachado es el precio de lista REAL que rige fuera de la
//  campana (el mismo p.price de siempre). No es un precio inflado.
// ============================================================================
window.FV_BF={activo:true,pct:15,etiqueta:"Black Friday",desde:"2026-11-26T00:00:00-05:00",hasta:"2026-11-30T01:00:00-05:00",acumulaCodigo:false};

function fvBFActivo(){
  var bf=window.FV_BF;
  if(!bf||!bf.activo||!(bf.pct>0))return false;
  var ahora=Date.now();
  if(bf.desde){var d=Date.parse(bf.desde);if(!isNaN(d)&&ahora<d)return false}
  if(bf.hasta){var t=Date.parse(bf.hasta);if(!isNaN(t)&&ahora>=t)return false}
  return true;
}
// Precio final de UNA unidad a partir del precio de lista.
function fvPrecioFinal(lista){
  lista=Math.round(Number(lista)||0);
  if(!fvBFActivo()||lista<=0)return lista;
  return Math.round(lista*(100-window.FV_BF.pct)/1000)*10;
}
// {lista, final, ahorro, pct, activo} de una pieza de PRODUCTS.
function fvPrecio(p){
  var lista=Math.round(Number(p&&p.price)||0);
  var activo=fvBFActivo()&&lista>0;
  var final=activo?fvPrecioFinal(lista):lista;
  return {lista:lista,final:final,ahorro:lista-final,pct:activo?window.FV_BF.pct:0,activo:activo};
}
function fvPesos(n){return "$"+Math.round(Number(n)||0).toLocaleString("es-CO")}
// Etiqueta corta de la campana: "Black Friday −15 %" (U+2212 menos, espacio fino antes de %).
function fvBFEtiqueta(){return window.FV_BF.etiqueta+" \u2212"+window.FV_BF.pct+"\u00a0%"}
// Marcado accesible del precio: tachado en <s> con "Precio anterior" para
// lectores de pantalla, precio final y la pildora de la campana.
// cls: prefijo de clase del contexto (para tamanos propios de cada vista).
function fvPrecioHTML(p,cls){
  var pr=fvPrecio(p);cls=cls||"";
  if(!pr.activo)return '<span class="'+cls+'">'+fvPesos(pr.lista)+'</span>';
  return '<span class="bf-precio">'+
    '<s class="bf-antes"><span class="bf-sr">Precio anterior: </span>'+fvPesos(pr.lista)+'</s>'+
    '<span class="bf-final '+cls+'"><span class="bf-sr">Precio con descuento: </span>'+fvPesos(pr.final)+'</span>'+
    '<span class="bf-pill">'+fvBFEtiqueta()+'</span>'+
  '</span>';
}
// Normaliza un carrito guardado: cada item queda con price = precio FINAL y
// precioLista = precio de lista, recalculados SIEMPRE desde el catalogo por id.
// Sirve para carritos viejos (solo traian price de lista) y para cuando la
// campana se apague (vuelven solos al precio de lista).
// Foto de la pieza en el color elegido (la primera si ese color no tiene foto propia).
function fvFotoColor(p,color){
  var f=p.images||[],n=(p.colorImages||{})[color];
  return f[n]||f[0]||"";
}
function fvNormalizarCarrito(cart){
  if(!Array.isArray(cart))return [];
  var cat=(typeof PRODUCTS!=="undefined"&&Array.isArray(PRODUCTS))?PRODUCTS:[];
  cart.forEach(function(i){
    if(!i)return;
    var p=null;for(var k=0;k<cat.length;k++){if(cat[k].id===i.id){p=cat[k];break}}
    if(p){var pr=fvPrecio(p);i.precioLista=pr.lista;i.price=pr.final;i.img=fvFotoColor(p,i.color)}
    else if(i.precioLista==null)i.precioLista=i.price;
  });
  return cart;
}
// Totales del carrito: lista, final, ahorro de la campana.
function fvTotalesCarrito(cart){
  var lista=0,final=0;
  (cart||[]).forEach(function(i){var q=Number(i.qty)||0;final+=(Number(i.price)||0)*q;lista+=(Number(i.precioLista!=null?i.precioLista:i.price)||0)*q});
  return {lista:lista,final:final,ahorro:lista-final};
}
// Envio por VOLUMEN (30-dic-2026): cada pieza tiene un tamano (0 pequena,
// 1 mediana, 2 grande, 3 extragrande). Se cobra completa la mas grande y un
// valor menor por cada pieza adicional. Bucaramanga metropolitana: gratis.
// Pieza nueva: agregar su id aqui Y en lib/catalogo-precios.js (servidor); sin id cuenta como grande.
window.FV_ENVIO={
  tarifa:[20000,30000,45000,85000],
  extra:[5000,12000,20000,85000],
  piezas:[
    // PEQUEÑA
    "lampara-caribe-brisa lampara-caribe-coral mini-lampara-caribe-marea florero-triptico florero-diptico mini-florero micro-vaso vaso-florero vaso-ondas mini-vaso-ondas solitario-circular solitario-guitarra solitario-teja porta-plantas-individual plato-postre plato-ensalada portavasos-cuadrados candelabro-arco candelabro-manta",
    // MEDIANA
    "lampara-caribe-marea aplique-caribe-marea bandeja-maxi-rect-ondas bandeja-hoja-midi-relieve centro-mesa-redondo-mosaico florero-alto-irregular florero-irregular-boca-ancha porta-plantas-doble porta-plantas-triple porta-matera porta-pasabocas-doble plato-cena pedestal-repostero centro-mesa-huella",
    // GRANDE
    "bandeja-hoja-maxi-irregular bandeja-hoja-jaspeada-xl centro-mesa-ovalado-franjas centro-mesa-ovalado-mosaico centro-mesa-conico-mosaico centro-mesa-conico-degrade centro-mesa-ovalado-hojas centro-mesa-conico-hojas centro-mesa-cuadrado-mosaico centro-mesa-ovalado-liso centro-mesa-conico-franjas centro-mesa-conico centro-mesa-marea centro-mesa-folia bandeja-vetas bandeja-folia-hoja centro-mesa-huella-xl batea-pliegues bandeja-folia-hoja-xl centro-mesa-esfera",
    // EXTRAGRANDE
    "lampara-triada"
  ]
};
function fvTamano(id){for(var t=0;t<4;t++)if((" "+window.FV_ENVIO.piezas[t]+" ").indexOf(" "+id+" ")>=0)return t;return 2}
function fvEnvio(items,metodo){
  if(metodo==="bucaramanga")return 0;
  var mayor=-1,suma=0;
  (items||[]).forEach(function(i){
    var q=Math.floor(Number(i&&i.qty));if(!(q>=1))q=1;if(q>20)q=20;
    var t=fvTamano(i&&i.id);if(t>mayor)mayor=t;suma+=window.FV_ENVIO.extra[t]*q;
  });
  return mayor<0?0:suma-window.FV_ENVIO.extra[mayor]+window.FV_ENVIO.tarifa[mayor];
}
// Importe de una linea del carrito: lista tachada encima del final, alineados
// a la derecha. Sin campana (o pieza sin rebaja) devuelve solo el importe.
function fvLineaHTML(i){
  var q=Number(i&&i.qty)||0,f=(Number(i&&i.price)||0)*q;
  var l=(Number(i&&i.precioLista!=null?i.precioLista:i&&i.price)||0)*q;
  if(l>f)return '<span class="bf-linea"><s class="bf-antes"><span class="bf-sr">Precio anterior: </span>'+fvPesos(l)+'</s><span class="bf-final"><span class="bf-sr">Precio con descuento: </span>'+fvPesos(f)+'</span></span>';
  return fvPesos(f);
}

// ============================================================================
//  UN SOLO DESCUENTO POR PEDIDO (regla de Ricardo) · espejo EXACTO de
//  recalcularTotal() en fv-functions/netlify/functions/lib/catalogo-precios.js
//  cod = {code:"FV20-...", tipo:"vip"} | {code:"FV10-...", tipo:"circulo"} | {code:"FV15-...", tipo:"club"} | null
//  (solo se pasa un codigo ya VERIFICADO).
//   - FV20 (vip):            precios de LISTA, descuento 20 % del subtotal de lista
//   - FV15 sin Black Friday: precios de lista, descuento 15 %
//   - FV15 con Black Friday: precios BF, sin descuento extra (mismo 15 %;
//                            el codigo NO se gasta: no se manda al pago)
//   - FV10 (circulo) sin BF: precios de lista, descuento 10 %
//   - FV10 con Black Friday: precios BF, sin descuento extra (el 15 % publico es
//                            mayor; el codigo NO se gasta: no se manda al pago)
//   - sin codigo:            precios BF si la campana esta activa
//  envio por volumen de las piezas. codigoPago = codigo que se manda a
//  wompi-sign (solo el que de verdad da el descuento).
// ============================================================================
window.FV_VIP={pct:20};
// Transferencia directa a Felipe (sin pasarela): 4 % menos sobre las piezas.
// Se suma al 10 % de primera compra (FV10): el 4 % va sobre lo que queda.
// No se suma a FV20, FV15 ni Black Friday. Espejo de recalcularTotal (servidor).
// Círculos de color: tonos tomados de las fotos del vidrio; los mezclados llevan un recorte de la foto real. Un color nuevo sin tono aquí sale gris claro; su nombre siempre se lee arriba.
window.FV_TONOS={"Transparente":"/img/tonos/transparente.webp","Azul":"/img/tonos/azul.webp","Azul rey":"/img/tonos/azul-rey.webp","Gris":"/img/tonos/gris.webp","Verde":"/img/tonos/verde.webp","Verde agua":"/img/tonos/verde-agua.webp","Ámbar":"/img/tonos/ambar.webp","Turquesa":"/img/tonos/turquesa.webp","Celeste":"/img/tonos/celeste.webp","Amarillo":"/img/tonos/amarillo.webp","Dorado":"/img/tonos/dorado.webp","Rosa":"/img/tonos/rosa.webp","Rosado":"/img/tonos/rosado.webp","Oro Rosa":"/img/tonos/oro-rosa.webp","Cobre":"/img/tonos/cobre.webp","Gris y dorado":"/img/tonos/gris-dorado.webp","Verde y amarillo degradé":"/img/tonos/verde-amarillo.webp","Transparente degradé verde":"/img/tonos/transparente-verde.webp","Transparente degradé verde-amarillo-turquesa":"/img/tonos/verde-amarillo-turquesa.webp","Aguamarina degradé verde-amarillo":"/img/tonos/aguamarina.webp"};
function fvColorBoton(c,activo){const t=window.FV_TONOS[c]||"#f1ede7,#cfc8bd",f=t[0]==="/"?`url(${t}) center/cover`:`linear-gradient(135deg,${t})`;return `<button type="button" class="color-pick${activo?" active":""}" data-c="${c}" aria-label="${c}" aria-pressed="${!!activo}" title="${c}"><i style="background:${f}"></i></button>`}
// INTERRUPTOR DE WOMPI (tarjeta, PSE, Nequi y cuotas). En false la web no lo ofrece y queda la
// transferencia ya elegida, mas WhatsApp; el regreso de pagos ya hechos sigue funcionando.
// Para reactivarlo: activo:true, subir products.js?v= en los html y correr tools/generar-paginas.js.
window.FV_WOMPI={activo:false};
function fvWompi(){return !!(window.FV_WOMPI&&window.FV_WOMPI.activo)}
// INTERRUPTOR DE BOLD (tarjeta, PSE y Nequi). Si los dos estan activos, cobra Bold.
window.FV_BOLD={activo:true};
function fvBold(){return !!(window.FV_BOLD&&window.FV_BOLD.activo)}
function fvEnLinea(){return fvBold()||fvWompi()}
// data-wompi="si" se ve con pago en linea (Bold o Wompi); "no", sin el; "solo", unicamente con Wompi.
(function(){
  if(typeof document==="undefined"||!document.documentElement)return;
  function pintar(){document.querySelectorAll("[data-wompi]").forEach(function(e){var v=e.getAttribute("data-wompi");e.hidden=v==="solo"?!fvWompi():(v==="si")!==fvEnLinea()})}
  pintar();document.addEventListener("DOMContentLoaded",pintar);
})();
window.FV_TRANSF={activo:true,pct:4,llave:"@felipe737",qr:"/img/pago/qr-breb.png"};
function fvPagoGuardado(){if(!fvEnLinea())return window.FV_TRANSF.activo?"transferencia":"";try{return localStorage.getItem("fv_forma_pago")==="transferencia"&&window.FV_TRANSF.activo?"transferencia":""}catch(e){return ""}}
function fvGuardarPago(m){if(!fvEnLinea())return;try{m==="transferencia"?localStorage.setItem("fv_forma_pago",m):localStorage.removeItem("fv_forma_pago")}catch(e){}}
// Precio de UNA pieza por transferencia (sin rebaja si ya hay Black Friday).
function fvPrecioTransf(pr){return window.FV_TRANSF.activo&&!pr.activo?pr.final-Math.round(pr.final*window.FV_TRANSF.pct/100):pr.final}
function fvTipoCodigo(code){
  code=String(code||"").trim().toUpperCase();
  if(/^FV20-[A-Z0-9]{7}$/.test(code))return "vip";
  if(/^FV10-[A-Z0-9]{7}$/.test(code))return "circulo";
  if(/^FV15-[A-Z0-9]{7}$/.test(code))return "club";
  return "";
}
function fvResumen(cart,metodo,cod,pago){
  var tot=fvTotalesCarrito(cart);
  var tipo=cod&&cod.code?cod.tipo:"";
  var r={subtotalLista:tot.lista,descuentoBF:0,subtotal:0,descuento:0,envio:0,total:0,
         descuentoTransf:0,tipo:"ninguno",pctCodigo:0,codigoPago:null,codigoIgualQueBF:false,codigoMenorQueBF:false,bfActivo:fvBFActivo()};
  if(tipo==="vip"){
    r.subtotal=tot.lista;r.descuento=Math.round(tot.lista*0.20);r.tipo="vip";r.pctCodigo=20;r.codigoPago=cod.code;
  }else if(tipo==="circulo"&&r.bfActivo){
    r.subtotal=tot.final;r.descuentoBF=tot.ahorro;r.tipo="bf";r.pctCodigo=10;r.codigoMenorQueBF=true;
  }else if(tipo==="circulo"){
    r.subtotal=tot.final;r.descuentoBF=tot.ahorro;r.descuento=Math.round(tot.final*0.10);r.tipo="circulo";r.pctCodigo=10;r.codigoPago=cod.code;
  }else if(tipo==="club"&&r.bfActivo&&!window.FV_BF.acumulaCodigo){
    r.subtotal=tot.final;r.descuentoBF=tot.ahorro;r.tipo="bf";r.pctCodigo=15;r.codigoIgualQueBF=true;
  }else if(tipo==="club"){
    r.subtotal=tot.final;r.descuentoBF=tot.ahorro;r.descuento=Math.round(tot.final*0.15);r.tipo="club";r.pctCodigo=15;r.codigoPago=cod.code;
  }else{
    r.subtotal=tot.final;r.descuentoBF=tot.ahorro;r.tipo=tot.ahorro>0?"bf":"ninguno";
  }
  if(pago==="transferencia"&&window.FV_TRANSF.activo&&(r.tipo==="ninguno"||r.tipo==="circulo")){
    r.descuentoTransf=Math.round((r.subtotal-r.descuento)*window.FV_TRANSF.pct/100);
    r.descuento+=r.descuentoTransf;
    if(r.tipo==="ninguno")r.tipo="transferencia";
  }
  r.envio=fvEnvio(cart,metodo==="bucaramanga"?"bucaramanga":"domicilio");
  r.total=r.subtotal-r.descuento+r.envio;
  return r;
}

// ============================================================================
//  Textos que cambian con la hora de inicio: <html class="fv-bf"> cuando la
//  campana esta activa. CSS (tokens.css): .bf-solo se ve solo con fv-bf y
//  .bf-no solo sin ella. Se revisa cada 20 s: al llegar la 1:00 a. m. la
//  pagina cambia sola (recarga si no estas escribiendo en un formulario ni en
//  el pago; ahi el servidor manda y el checkout ya lo controla).
// ============================================================================
(function(){
  if(typeof document==="undefined"||!document.documentElement)return;
  var raiz=document.documentElement,estado=fvBFActivo();
  raiz.classList.toggle("fv-bf",estado);
  setInterval(function(){
    var ahora=fvBFActivo();
    if(ahora===estado)return;
    estado=ahora;raiz.classList.toggle("fv-bf",ahora);
    var enPago=/checkout\.html|customer-info\.html/.test(location.pathname);
    var a=document.activeElement,escribiendo=a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    if(!enPago&&!escribiendo)location.reload();
  },20000);
})();
