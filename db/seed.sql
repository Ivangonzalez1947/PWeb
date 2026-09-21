-- Catálogo inicial de MiEcommerce.

INSERT INTO categories (name)
VALUES ('Bebidas')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Alimentos')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Electronica')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Indumentaria')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Juegos')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Automotor')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Hogar')
ON CONFLICT(name) DO NOTHING;


INSERT INTO categories (name)
VALUES ('Otros')
ON CONFLICT(name) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    1,
    'Whiskey Jack Daniel''s Honey',
    '750ml · Premium',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    19900,
    10,
    '/img/whisky.png',
    '["/img/whisky.png","/img/JackDaniels2.png","/img/JackDaniels3.png"]',
    '["Un licor de whiskey Jack Daniel''s con una mezcla de especias suaves, miel y el sabor característico de Tennessee.","Presenta aromas de caramelo y roble, con notas de vainilla y un acabado redondeado.","No incluye vasos. Las fotografías son ilustrativas."]',
    '["whisky","whiskey","jack","daniels","honey","bebida","alcohol"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    2,
    'Combo Hamburguesa',
    'Incluye gaseosa + papas',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    5000,
    10,
    '/img/comboburguer.jpg',
    '["/img/comboburguer.jpg"]',
    '["Combo de hamburguesa acompañado de papas y gaseosa.","La presentación puede variar según disponibilidad."]',
    '["hamburguesa","combo","comida","alimentos","papas","gaseosa","fast food"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    3,
    'Coca Cola',
    '2 unidades · 600ml',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    760,
    0,
    '/img/cocacola.png',
    '["/img/cocacola.png"]',
    '["Pack de dos unidades de Coca Cola de 600ml.","Servir fría. La fotografía es ilustrativa."]',
    '["coca","cola","gaseosa","bebida","bebidas","refresco"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    4,
    'Alitas BBQ',
    '1kg · Picante',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    4200,
    10,
    '/img/alitasbbq.jpg',
    '["/img/alitasbbq.jpg"]',
    '["Porción de alitas de pollo con salsa barbacoa y un toque picante.","Producto preparado para compartir."]',
    '["alitas","bbq","pollo","picante","comida","alimentos"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    5,
    'Helado Vainilla',
    '500ml · Premium',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    2900,
    10,
    '/img/heladovainilla.jpg',
    '["/img/heladovainilla.jpg"]',
    '["Helado cremoso sabor vainilla en presentación de 500ml.","Conservar congelado hasta el momento de consumir."]',
    '["helado","vainilla","postre","dulce","frio","alimentos"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    6,
    'Café de Especialidad',
    '250gr · Intenso',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    3400,
    10,
    '/img/cafe.jpg',
    '["/img/cafe.jpg"]',
    '["Café de especialidad de perfil intenso, presentado en un paquete de 250 gramos.","Ideal para espresso, filtro o cafetera italiana."]',
    '["cafe","café","especial","bebida","bebidas","cafeina","espresso"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    7,
    'Pizza de Peperoni',
    '8 porciones',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    4700,
    10,
    '/img/pizzapeperoni.jpg',
    '["/img/pizzapeperoni.jpg"]',
    '["Pizza con salsa de tomate, abundante mozzarella y rodajas de pepperoni, horneada hasta lograr una masa dorada y crujiente.","Un clásico con un toque picante."]',
    '["pizza","peperoni","comida","alimentos","alimento","mozzarella","crujiente"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    8,
    'Superpancho',
    'Incluye gaseosa',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    4100,
    10,
    '/img/superpancho.png',
    '["/img/superpancho.png"]',
    '["Superpancho con salchicha extralarga, pan suave y una combinación de ketchup, mostaza y mayonesa, coronado con crujientes papas pay.","Gaseosa a elección"]',
    '["pancho","salchicha","papas","pay","aderezos","gaseosa","super"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    9,
    'Ryzen 7 9800X3D',
    '8 núcleos y 16 hilos',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    500000,
    10,
    '/img/ryzen79800x3d.jpg',
    '["/img/ryzen79800x3d.jpg"]',
    '["Procesador AMD Ryzen 7 9800X3D con 8 núcleos y 16 hilos, ideal para gaming y tareas exigentes.","Cuenta con tecnología AMD 3D V-Cache y una frecuencia máxima de hasta 5.2 GHz."]',
    '["amd","ryzen","9800x3d","procesador","cache","cpu","gaming","computadora"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    10,
    'Mouse inalámbrico',
    'Con receptor USB',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    8500,
    24,
    '/img/mouseinalambrico.jpg',
    '["/img/mouseinalambrico.jpg"]',
    '["Mouse inalámbrico de tamaño compacto para tareas de estudio y oficina.","Incluye receptor USB."]',
    '["mouse","raton","inalambrico","usb","computadora"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    11,
    'Teclado mecánico',
    'USB · Retroiluminado',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    35000,
    12,
    '/img/tecladomecanico.png',
    '["/img/tecladomecanico.png"]',
    '["Teclado mecánico con retroiluminación para escribir y jugar.","Conexión mediante cable USB."]',
    '["teclado","mecanico","gaming","usb","computadora"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    12,
    'Auriculares con micrófono',
    'Vincha ajustable',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    22000,
    18,
    '/img/aurisinalambricos.jpg',
    '["/img/aurisinalambricos.jpg"]',
    '["Auriculares con almohadillas y micrófono para llamadas, clases y juegos.","La vincha permite ajustar su tamaño."]',
    '["auriculares","microfono","audio","gaming","clases"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    13,
    'Monitor de 24 pulgadas',
    'Full HD · HDMI',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    160000,
    7,
    '/img/monitor.jpg',
    '["/img/monitor.jpg"]',
    '["Monitor de 24 pulgadas con resolución Full HD para estudio, trabajo y entretenimiento.","Dispone de entrada HDMI."]',
    '["monitor","pantalla","24","full hd","hdmi"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    14,
    'Cámara web',
    'Full HD · USB',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    19000,
    0,
    '/img/webcam.jpg',
    '["/img/webcam.jpg"]',
    '["Cámara web para videollamadas y clases virtuales.","Incluye soporte para colocar sobre el monitor."]',
    '["camara","webcam","videollamada","usb","clases"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    15,
    'Disco SSD de 1 TB',
    'SATA · Formato 2,5 pulgadas',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    85000,
    9,
    '/img/ssd1tb.jpg',
    '["/img/ssd1tb.jpg"]',
    '["Unidad de estado sólido de 1 TB para almacenar archivos e instalar programas.","Verificá la compatibilidad SATA y el espacio de montaje de tu equipo."]',
    '["ssd","disco","almacenamiento","1tb","sata"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    16,
    'Memoria RAM de 16 GB',
    'DDR4 · 3200 MHz',
    (SELECT id FROM categories WHERE name = 'Electronica'),
    42000,
    14,
    '/img/ram.png',
    '["/img/ram.png"]',
    '["Módulo de memoria DDR4 de 16 GB para computadora de escritorio.","Verificá la compatibilidad con tu placa madre antes de elegirlo."]',
    '["ram","memoria","16gb","ddr4","computadora"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    17,
    'Empanadas de carne',
    'Media docena · Al horno',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    4800,
    20,
    '/img/empanadascarne.jpg',
    '["/img/empanadascarne.jpg"]',
    '["Seis empanadas al horno rellenas de carne y cebolla.","Una opción para compartir en el almuerzo o la cena."]',
    '["empanadas","carne","horno","comida","media docena"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    18,
    'Sándwich de milanesa',
    'Con lechuga y tomate',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    5600,
    13,
    '/img/sandwichmilanesa.jpeg',
    '["/img/sandwichmilanesa.jpeg"]',
    '["Sándwich de milanesa de carne con lechuga y tomate en pan fresco.","No incluye bebida ni guarnición."]',
    '["sandwich","milanesa","carne","comida","pan"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    19,
    'Papas fritas con cheddar',
    'Porción para compartir',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    3200,
    25,
    '/img/papascheddar.jpg',
    '["/img/papascheddar.jpg"]',
    '["Papas fritas acompañadas de salsa de queso cheddar.","Se entregan listas para consumir."]',
    '["papas","fritas","cheddar","queso","guarnicion"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    20,
    'Nuggets de pollo',
    '10 unidades · Con salsa',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    3800,
    17,
    '/img/nuggetspollo.jpg',
    '["/img/nuggetspollo.jpg"]',
    '["Diez bocados de pollo rebozados, acompañados de una salsa.","Ideales como entrada o para compartir."]',
    '["nuggets","pollo","bocados","comida","salsa"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    21,
    'Tostado de jamón y queso',
    'Pan de miga · Porción individual',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    2400,
    19,
    '/img/tostadajamonyqueso.jpg',
    '["/img/tostadajamonyqueso.jpg"]',
    '["Tostado de pan de miga relleno de jamón cocido y queso.","Una opción para el desayuno o la merienda."]',
    '["tostado","jamon","queso","sandwich","merienda"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    22,
    'Brownie de chocolate',
    'Porción individual · Con nueces',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    1800,
    0,
    '/img/browniechoco.jpg',
    '["/img/browniechoco.jpg"]',
    '["Brownie de chocolate con nueces y centro húmedo.","Ideal para acompañar con café o una bebida caliente."]',
    '["brownie","chocolate","nueces","postre","dulce"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    23,
    'Medialunas',
    '6 unidades · De manteca',
    (SELECT id FROM categories WHERE name = 'Alimentos'),
    2700,
    22,
    '/img/medialunas.jpg',
    '["/img/medialunas.jpg"]',
    '["Media docena de medialunas de manteca.","Para compartir en el desayuno o la merienda."]',
    '["medialunas","facturas","manteca","desayuno","merienda"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    24,
    'Agua mineral',
    '1,5 litros · Sin gas',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    900,
    45,
    '/img/aguamineral.jpg',
    '["/img/aguamineral.jpg"]',
    '["Agua mineral sin gas en botella de 1,5 litros.","Presentación individual."]',
    '["agua","mineral","sin gas","bebida","botella"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    25,
    'Agua con gas',
    '1,5 litros',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    1000,
    32,
    '/img/aguacongas.jpg',
    '["/img/aguacongas.jpg"]',
    '["Agua con gas en botella de 1,5 litros.","Servir fría."]',
    '["agua","gas","bebida","botella","refresco"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    26,
    'Jugo de naranja',
    '1 litro',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    1600,
    26,
    '/img/jugonaranja.jpg',
    '["/img/jugonaranja.jpg"]',
    '["Jugo de naranja en presentación de un litro.","Conservar refrigerado después de abrir."]',
    '["jugo","naranja","fruta","bebida","desayuno"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    27,
    'Limonada',
    '500 ml · Menta y jengibre',
    (SELECT id FROM categories WHERE name = 'Bebidas'),
    1400,
    18,
    '/img/limonada.jpg',
    '["/img/limonada.jpg"]',
    '["Limonada con menta y jengibre en presentación de 500 ml.","Servir bien fría."]',
    '["limonada","limon","menta","jengibre","bebida"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    28,
    'Remera básica',
    'Algodón · Talle M',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    12000,
    23,
    '/img/remerabasica.jpg',
    '["/img/remerabasica.jpg"]',
    '["Remera de algodón de manga corta y cuello redondo.","Modelo liso para uso diario, talle M."]',
    '["remera","algodon","ropa","basica","manga corta"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    29,
    'Remera deportiva',
    'Secado rápido · Talle L',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    16000,
    16,
    '/img/remeradeportiva.png',
    '["/img/remeradeportiva.png"]',
    '["Remera liviana de tejido de secado rápido para entrenar.","Presentación en talle L."]',
    '["remera","deportiva","entrenamiento","ropa","deporte"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    30,
    'Buzo con capucha',
    'Con bolsillo · Talle L',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    32000,
    11,
    '/img/buzocapucha.jpg',
    '["/img/buzocapucha.jpg"]',
    '["Buzo con capucha y bolsillo delantero.","Interior abrigado para días frescos, talle L."]',
    '["buzo","capucha","abrigo","ropa","invierno"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    31,
    'Campera impermeable',
    'Con capucha · Talle M',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    48000,
    6,
    '/img/camperaimper.jpg',
    '["/img/camperaimper.jpg"]',
    '["Campera con cierre frontal y capucha para días de lluvia.","Modelo liviano en talle M."]',
    '["campera","impermeable","lluvia","capucha","abrigo"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    32,
    'Pantalón de jean',
    'Corte recto · Talle 42',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    35000,
    13,
    '/img/jean.png',
    '["/img/jean.png"]',
    '["Pantalón de jean de corte recto con bolsillos delanteros y traseros.","Presentación en talle 42."]',
    '["pantalon","jean","denim","ropa","recto"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    33,
    'Short deportivo',
    'Liviano · Talle L',
    (SELECT id FROM categories WHERE name = 'Indumentaria'),
    14000,
    21,
    '/img/shortdepor.jpg',
    '["/img/shortdepor.jpg"]',
    '["Short liviano con cintura elástica para actividad física.","Presentación en talle L."]',
    '["short","deportivo","pantalon corto","ropa","verano"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    34,
    'Ajedrez',
    'Tablero plegable · 32 piezas',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    18000,
    12,
    '/img/ajedrez.jpg',
    '["/img/ajedrez.jpg"]',
    '["Juego de ajedrez con tablero plegable y juego completo de piezas.","Para dos jugadores."]',
    '["ajedrez","tablero","estrategia","juego","piezas"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    35,
    'Juego de damas',
    'Tablero y 24 fichas',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    8500,
    15,
    '/img/damas.webp',
    '["/img/damas.webp"]',
    '["Juego de damas con tablero y fichas de dos colores.","Para dos jugadores."]',
    '["damas","tablero","fichas","juego","mesa"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    36,
    'Naipes españoles',
    'Mazo de 50 cartas',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    3500,
    40,
    '/img/naipesespanoles.jpg',
    '["/img/naipesespanoles.jpg"]',
    '["Mazo de naipes españoles de 50 cartas.","Para jugar al truco, la escoba y otros juegos tradicionales."]',
    '["naipes","cartas","españoles","espanoles","truco","escoba"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    37,
    'Naipes de póker',
    '52 cartas y 2 comodines',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    4200,
    31,
    '/img/naipespoker.png',
    '["/img/naipespoker.png"]',
    '["Mazo de 52 cartas con dos comodines.","Para póker y otros juegos de cartas."]',
    '["naipes","cartas","poker","póker","mazo"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    38,
    'Rompecabezas de 1000 piezas',
    'Diseño de paisaje',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    15000,
    9,
    '/img/rompecabezas1000.webp',
    '["/img/rompecabezas1000.webp"]',
    '["Rompecabezas de mil piezas con ilustración de un paisaje.","Para armar en una superficie amplia."]',
    '["rompecabezas","puzzle","1000","piezas","paisaje"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    39,
    'Torre de bloques',
    '54 bloques de madera',
    (SELECT id FROM categories WHERE name = 'Juegos'),
    12000,
    0,
    '',
    '[""]',
    '["Juego de equilibrio con 54 bloques de madera.","Retirá bloques y volvé a colocarlos arriba sin derribar la torre."]',
    '["torre","bloques","madera","equilibrio","juego"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    40,
    'Compresor portátil',
    '12 V · Con manómetro',
    (SELECT id FROM categories WHERE name = 'Automotor'),
    38000,
    8,
    '/img/compresorportatil.webp',
    '["/img/compresorportatil.webp"]',
    '["Compresor portátil con manómetro para inflar neumáticos.","Funciona conectado a una toma compatible de 12 V."]',
    '["compresor","inflador","neumaticos","auto","manometro"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    41,
    'Kit de limpieza',
    'Shampoo · Esponja · Paño',
    (SELECT id FROM categories WHERE name = 'Automotor'),
    14500,
    14,
    '/img/kitlimpiezaauto.webp',
    '["/img/kitlimpiezaauto.webp"]',
    '["Kit para el lavado del vehículo con shampoo, esponja y paño.","Seguí las indicaciones de uso de cada componente."]',
    '["kit","limpieza","auto","lavado","shampoo"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    42,
    'Paños de microfibra',
    'Pack de 3 · 40 × 40 cm',
    (SELECT id FROM categories WHERE name = 'Automotor'),
    4500,
    36,
    '/img/microfibraauto.webp',
    '["/img/microfibraauto.webp"]',
    '["Tres paños de microfibra para tareas de limpieza del vehículo.","Medidas de cada paño: 40 × 40 cm."]',
    '["paños","panos","microfibra","limpieza","auto"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    43,
    'Parasol plegable',
    'Para parabrisas · 130 × 60 cm',
    (SELECT id FROM categories WHERE name = 'Automotor'),
    8000,
    19,
    '/img/pararsolauto.jpeg',
    '["/img/pararsolauto.jpeg"]',
    '["Parasol plegable para colocar en el parabrisas con el vehículo estacionado.","Verificá las medidas de tu parabrisas."]',
    '["parasol","sol","parabrisas","auto","plegable"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    44,
    'Pava eléctrica',
    '1,7 litros',
    (SELECT id FROM categories WHERE name = 'Hogar'),
    30000,
    13,
    '/img/pavaelectrica.jpg',
    '["/img/pavaelectrica.jpg"]',
    '["Pava eléctrica de 1,7 litros para calentar agua.","Cuenta con base desmontable y apagado automático al hervir."]',
    '["pava","electrica","agua","cocina","hogar"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    45,
    'Tostadora',
    '2 rebanadas · Dorado regulable',
    (SELECT id FROM categories WHERE name = 'Hogar'),
    26000,
    10,
    '/img/tostadora.jpg',
    '["/img/tostadora.jpg"]',
    '["Tostadora para dos rebanadas con regulación del nivel de dorado.","Incluye bandeja recolectora de migas."]',
    '["tostadora","pan","desayuno","cocina","hogar"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    46,
    'Cafetera de filtro',
    'Jarra de 1,2 litros',
    (SELECT id FROM categories WHERE name = 'Hogar'),
    42000,
    7,
    '/img/cafeterafiltro.jpg',
    '["/img/cafeterafiltro.jpg"]',
    '["Cafetera eléctrica de filtro con jarra de vidrio.","Capacidad de la jarra: 1,2 litros."]',
    '["cafetera","cafe","filtro","desayuno","cocina"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    47,
    'Licuadora',
    'Jarra de 1,5 litros',
    (SELECT id FROM categories WHERE name = 'Hogar'),
    39000,
    0,
    '/img/licuadora.jpg',
    '["/img/licuadora.jpg"]',
    '["Licuadora de uso doméstico para preparar licuados y otras mezclas.","Cuenta con jarra de 1,5 litros y velocidades seleccionables."]',
    '["licuadora","licuados","cocina","electrodomestico","hogar"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    48,
    'Sartén antiadherente',
    '24 cm · Con mango',
    (SELECT id FROM categories WHERE name = 'Hogar'),
    18000,
    22,
    '/img/sartenantiadherente.webp',
    '["/img/sartenantiadherente.webp"]',
    '["Sartén de 24 cm con recubrimiento antiadherente.","Utilizá utensilios adecuados para cuidar su superficie."]',
    '["sarten","sartén","antiadherente","cocina","utensilio"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    49,
    'Mochila',
    '20 litros · Uso diario',
    (SELECT id FROM categories WHERE name = 'Otros'),
    28000,
    15,
    '/img/mochila.jpg',
    '["/img/mochila.jpg"]',
    '["Mochila con compartimento principal y bolsillo delantero.","Capacidad aproximada de 20 litros."]',
    '["mochila","estudio","viaje","facultad","transporte"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    50,
    'Paraguas',
    'Plegable · Con funda',
    (SELECT id FROM categories WHERE name = 'Otros'),
    10000,
    12,
    '/img/paraguas.webp',
    '["/img/paraguas.webp"]',
    '["Paraguas plegable de tamaño compacto.","Incluye funda para guardarlo y transportarlo."]',
    '["paraguas","lluvia","plegable","funda","accesorio"]'
)
ON CONFLICT(id) DO NOTHING;


INSERT INTO products (
    id, name, subtitle, category_id, price, stock,
    image, images, description, keywords
)
VALUES (
    51,
    'Correa para mascotas',
    '1,5 metros · Con mosquetón',
    (SELECT id FROM categories WHERE name = 'Otros'),
    6500,
    24,
    '/img/correamascotas.webp',
    '["/img/correamascotas.webp"]',
    '["Correa de paseo con asa y mosquetón para sujetar al collar o arnés.","Longitud de 1,5 metros. No incluye collar ni arnés."]',
    '["correa","mascotas","perro","paseo","mosqueton"]'
)
ON CONFLICT(id) DO NOTHING;
