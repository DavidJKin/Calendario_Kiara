# BLOOM — The Art of Flowers

Experiencia floral del día 20 del calendario. El calendario abre la versión estática de **site/** a pantalla completa. También se puede visitar **site/index.html** mediante un servidor local.

## Desarrollo

Desde esta carpeta, instala las dependencias con **npm install**. Usa **npm run dev** para editar y **npm run build** para regenerar **site/**. La carpeta publicada se incluye para que el calendario funcione sin instalar Node.

Los contenidos, las paletas y las interacciones están en **public/experience.js**. Los estilos viven en **public/bloom.css** y la entrada de Next.js está en **app/**.

## Imágenes

Las fotografías se generaron con Higgsfield. El coste estimado fue de 0,75 créditos para la prueba y 7,5 créditos para diez imágenes adicionales. Se prepararon recortes transparentes, pétalos individuales y capas de papel y cinta.

La apertura de la rosa utiliza cuatro imágenes generadas que se mezclan con el desplazamiento. El envoltorio utiliza capas fotográficas de papel y lazo sobre las flores elegidas. No se dispone de un video continuo de apertura ni de modelos 3D de las flores.

Los archivos originales y los modelos de recorte se guardan localmente en carpetas ignoradas por Git. Para repetir la preparación, coloca los originales en **.sources/** con los nombres usados por **scripts/prepare-assets.py**, instala **rembg[cpu]** y ejecuta ese script. El recorte de las capas de envoltorio también se puede repetir con **python scripts/prepare-wrap.py**.

## Publicación

Publica el calendario completo, incluida la carpeta **bloom/site/**. No se requieren servicios de servidor, cuentas ni pagos para utilizar la experiencia.
