# BLOOM — The Art of Flowers

Experiencia floral de los días 20, 21, 22 y 24 del calendario. El día 20 presenta las flores y la historia para Kiara. El día 21 permite crear, envolver y descargar un ramo. El día 22 muestra mensajes entre pétalos que caen durante toda la página y una dedicatoria final. El día 24 abre una presentación para Kiara con el video personal de **assets/dia24-video.mp4**, una carta y un cierre con las seis flores. El calendario abre la versión estática de **site/** a pantalla completa.

## Desarrollo

Desde esta carpeta, instala las dependencias con **npm install**. Usa **npm run dev** para editar y **npm run build** para regenerar **site/**. La carpeta publicada se incluye para que el calendario funcione sin instalar Node.

Las interacciones están en **public/experience.js** y **public/petal-rain.js**. Los estilos viven en **public/bloom.css** y la entrada de Next.js está en **app/**. Los mensajes del día 22 se editan en **data.js**, en el calendario.

## Imágenes

Las fotografías se generaron con Higgsfield. El coste estimado fue de 0,75 créditos para la prueba y 7,5 créditos para diez imágenes adicionales. Se prepararon recortes transparentes, pétalos individuales y capas de papel y cinta.

La apertura de la rosa utiliza cuatro imágenes generadas que se mezclan con el desplazamiento. El envoltorio utiliza capas fotográficas de papel y lazo sobre las flores elegidas. No se dispone de un video continuo de apertura ni de modelos 3D de las flores.

Los archivos originales y los modelos de recorte se guardan localmente en carpetas ignoradas por Git. Para repetir la preparación, coloca los originales en **.sources/** con los nombres usados por **scripts/prepare-assets.py**, instala **rembg[cpu]** y ejecuta ese script. El recorte de las capas de envoltorio también se puede repetir con **python scripts/prepare-wrap.py**.

## Publicación

Publica el calendario completo, incluida la carpeta **bloom/site/**. No se requieren servicios de servidor, cuentas ni pagos para utilizar la experiencia.
