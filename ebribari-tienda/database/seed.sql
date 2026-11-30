USE ebribari;
INSERT IGNORE INTO categorias (id, nombre, slug) VALUES
 (1,'Pulseras','pulseras'),(2,'Collares','collares'),(3,'Aretes','aretes'),
 (4,'Anillos','anillos'),(5,'Relojes','relojes'),(6,'Accesorios','accesorios');

-- Catálogo tomado de los PDF "Catálogo Fotográfico de Joyería".
-- Los PDF NO traen precios ni existencias: quedan en precio 0.00 / existencias 0 y provisional=1
-- ("Por confirmar" en la tienda). Para venderlos: UPDATE productos SET precio=..., existencias=..., provisional=0 WHERE sku='...';
-- Los SKU son códigos internos propuestos; cámbialos si ya usas otros.
INSERT IGNORE INTO productos (id, sku, categoria_id, nombre, descripcion, precio, existencias, provisional) VALUES
 (1,'PUL-001',1,'Pulsera de Eslabones con Dijes de Ojo','Pulsera de eslabones dorados con dijes de ojo.',0.00,0,1),
 (2,'PUL-002',1,'Pulsera Tipo Italiana Bicolor con Medallas','Pulsera elástica bicolor en acero inoxidable con tres medallas.',0.00,0,1),
 (3,'COL-001',2,'Collar de Eslabones con Dije de Reloj','Collar dorado de eslabones con dije de reloj cuadrado.',0.00,0,1),
 (4,'COL-002',2,'Gargantilla Lisa con Dijes (Corazón, Hongo, Rana y Flor)','Gargantilla dorada con dijes de corazón, hongo, rana y flor.',0.00,0,1),
 (5,'ARE-001',3,'Arracadas Plateadas con Dije de Cristal','Par de arracadas plateadas con dije rectangular de cristal.',0.00,0,1),
 (6,'ARE-002',3,'Broqueles de Concha Dorada con Esmalte Rosa','Par de broqueles con forma de concha dorada y detalles en rosa.',0.00,0,1),
 (7,'ANI-001',4,'Anillo Abierto de Ojo con Cristales y Detalle Turquesa','Anillo dorado abierto con motivo de ojo, cristales y centro azul turquesa.',0.00,0,1),
 (8,'ANI-002',4,'Anillo Dorado con Estrellas','Anillo dorado con diseño de múltiples estrellas.',0.00,0,1),
 (9,'ARE-003',3,'Arracadas Ojo Verde','Arracadas plateadas con dijes de ojo verde.',0.00,0,1),
 (10,'ANI-003',4,'Anillos Florales','Anillos dorados con diseño de flores y pedrería.',0.00,0,1),
 (11,'ARE-004',3,'Aretes Mariquita','Aretes de mariquita dorada y blanca.',0.00,0,1),
 (12,'PUL-003',1,'Pulsera Cruces Plateada','Pulsera plateada de eslabones con dijes de cruces.',0.00,0,1),
 (13,'ACC-001',6,'Accesorio Moño Dorado','Accesorio dorado en forma de moño.',0.00,0,1),
 (14,'ANI-004',4,'Anillo Esferas Plateado','Anillo plateado ancho de esferas pulidas.',0.00,0,1),
 (15,'ANI-005',4,'Anillos Flor','Anillos dorados de flor.',0.00,0,1),
 (16,'PUL-004',1,'Pulsera Dijes Marinos','Pulsera metálica con dijes marinos dorados.',0.00,0,1),
 (17,'COL-003',2,'Collar Sol y Madera','Collar dorado con dije central de sol y madera.',0.00,0,1),
 (18,'COL-004',2,'Collar Reloj Plateado','Collar plateado de eslabones con dije de reloj cuadrado.',0.00,0,1);

-- Fotos: copia cada archivo a client/public/img/productos/ con el nombre IMG_xxxx.jpg (el código del PDF).
INSERT IGNORE INTO imagenes_productos (producto_id, url, tipo, orden) VALUES
 (1,'/img/productos/IMG_7518.jpg','detalle',0),
 (1,'/img/productos/IMG_7519.jpg','puesto',1),
 (2,'/img/productos/IMG_7516.jpg','detalle',0),
 (2,'/img/productos/IMG_7517.jpg','puesto',1),
 (3,'/img/productos/IMG_7514.jpg','detalle',0),
 (3,'/img/productos/IMG_7515.jpg','puesto',1),
 (4,'/img/productos/IMG_7512.jpg','detalle',0),
 (4,'/img/productos/IMG_7513.jpg','puesto',1),
 (5,'/img/productos/IMG_7510.jpg','detalle',0),
 (5,'/img/productos/IMG_7511.jpg','puesto',1),
 (6,'/img/productos/IMG_7508.jpg','detalle',0),
 (6,'/img/productos/IMG_7509.jpg','puesto',1),
 (7,'/img/productos/IMG_7506.jpg','detalle',0),
 (7,'/img/productos/IMG_7507.jpg','puesto',1),
 (8,'/img/productos/IMG_7504.jpg','detalle',0),
 (8,'/img/productos/IMG_7505.jpg','puesto',1),
 (9,'/img/productos/IMG_7498.jpg','principal',0),
 (10,'/img/productos/IMG_7497.jpg','principal',0),
 (11,'/img/productos/IMG_7499.jpg','principal',0),
 (12,'/img/productos/IMG_7501.jpg','principal',0),
 (13,'/img/productos/IMG_7494.jpg','principal',0),
 (14,'/img/productos/IMG_7493.jpg','principal',0),
 (15,'/img/productos/IMG_7492.jpg','principal',0),
 (16,'/img/productos/IMG_7495.jpg','principal',0),
 (17,'/img/productos/IMG_7500.jpg','principal',0),
 (18,'/img/productos/IMG_7496_3.jpg','principal',0);
