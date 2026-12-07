# ParaBox · Diseño, impresión y montaje

Abre el sitio web o ejecuta `index.html` sin conexión. Elige el idioma en la parte superior. El navegador recuerda la elección si dispone de almacenamiento local. Guarda tus ajustes en JSON antes de cerrar la pestaña.

**Restablecer** recupera el maletín con un interior de **200 × 150 mm**. La base tiene **60 mm** de profundidad y la tapa **20 mm**, lo que da **80 mm** de altura interior al cerrar. Las 22 piezas incluyen dos cierres, un asa delantera, ocho pasadores y ocho seguros en R. Las dos bisagras están integradas en las carcasas. **Modelo original sin accesorios** recupera la versión anterior de 120 × 70 mm.

El ajuste del espacio para los dedos añade **18 mm** a la longitud que determinan los soportes y los brazos. Con el asa inicial extendida a 0°, la abertura mide **85 mm** de ancho. En el centro quedan **57,8 mm** entre la pared y el borde interior del asa.

![Medidas interiores del modelo inicial en milímetros](ParaBox-200x150.svg)

Con el asa delantera extendida a 0°, el tamaño total es de 208,52 × 235,46 × 84,8 mm. Las piezas se imprimen por separado.

## Medidas y junta

- La longitud sigue el lado de los cierres. La anchura va de los cierres a las bisagras. Cada altura se mide desde la superficie plana interior hasta el plano de cierre. Ten en cuenta las esquinas redondeadas y el chaflán del fondo.
- Las medidas exteriores introducidas incluyen cierres y bisagras. **Tamaño total** incluye además el asa en el ángulo elegido, los pasadores y los seguros generados. Añade por separado el espacio de la tornillería comprada.
- Ajusta por separado el número de cierres y bisagras. Los soportes, las rampas y los seguros limitan el espacio disponible. Si una medida es incompatible, se mantiene la última vista válida. Corrige el valor para volver a exportar.
- La junta continua sigue el perímetro y tiene una sección de 1,8 × 1,4 mm. El labio de la tapa comprime teóricamente la junta 0,3 mm. Usa material flexible y comprueba la estanqueidad.

## Manejo de la vista

Arrastra con el botón izquierdo para girar y con el derecho para desplazar. Gira la rueda para ampliar o reducir. El clic central está desactivado. Haz doble clic o ajusta la vista para centrar el modelo. En pantalla táctil, gira con un dedo y desplaza o cambia el zoom con dos. Los botones de colores muestran u ocultan grupos. Mayús + clic aísla un grupo. Al ocultar el último reaparecen todos.

## Asa abatible

**Delante.** Los cierres se acercan a las esquinas. Los soportes se imprimen junto con la base. Coloca los brazos por fuera de los soportes, con las cabezas de los pasadores hacia fuera y los seguros hacia dentro. Pon el asa a 0° para abrir los cierres. Los ángulos positivos la bajan. Comprueba si sobresale por debajo antes de apoyar el maletín.

**A la derecha o a la izquierda.** El montaje es igual, con los soportes entre los nervios. Un ángulo positivo eleva el asa hacia la tapa.

**Sobre la tapa.** El arco gira sobre dos tornillos laterales. Usa tornillos aptos para plástico y arandelas. Los taladros guía ciegos tienen 5,25 mm de profundidad. Elige la longitud según el brazo y la arandela. Evita que el tornillo toque el fondo o bloquee el giro. La tapa y los cierres soportan la carga.

En **Soportes, orificios y sección**, el valor 0 activa el cálculo automático de la distancia entre ejes o la altura del eje. Puedes ajustar los brazos, la empuñadura, el grosor, la holgura lateral y los diámetros. La abertura real puede aumentar para alojar los soportes. En la tapa, la anchura del maletín determina la separación entre brazos.

## Pasadores y cantidades

**Generar pasadores imprimibles** crea orificios pasantes de Ø3,4 mm con techo a 45°, invertido en la tapa según la orientación de impresión. Desactiva la opción para conservar los orificios originales para tornillos. El cierre tiene un paso de Ø3,2 mm. La holgura inicial es de 0,25 mm sobre el diámetro.

| Pasador | Cantidad | Ø vástago | Longitud total |
| --- | ---: | ---: | ---: |
| Bisagra | 2 | 3,15 mm | 35,32 mm |
| Cierre | 4 | 2,95 mm | 35,32 mm |
| Asa | 2 | 3,15 mm | 21,72 mm |

La cabeza estándar mide Ø5,4 × 2 mm. La punta plana tiene un orificio transversal de Ø1 mm. Puedes ajustar la cabeza, la holgura axial y el diámetro del orificio. La cabeza del pasador del asa puede crecer con el vástago.

## Orientación de impresión

1. Apoya la base sobre el fondo, la tapa sobre su cara exterior y la junta flexible en plano.
2. Imprime los cierres de lado con el orificio vertical y el asa sobre la cara ancha. El asa y los soportes tienen pendientes de 45°.
3. Coloca los pasadores de pie sobre la cabeza. Valora añadir un borde de adhesión. Las capas pueden separarse cerca del orificio transversal.
4. Imprime un seguro de prueba en plano y sin soportes, por ejemplo en PETG. La pata recta mide 0,50 × 0,60 mm. Prueba tres capas de 0,20 mm incluida la primera. Comprueba en el laminador que la trayectoria sea continua. Evita aplastar demasiado la primera capa.

La vista **Imprimir** muestra todas las copias en su orientación STL. El rojo señala voladizos superiores a 45°. Revisa puentes, refrigeración, adhesión y tamaño de la cama en el laminador.

## Montaje y bloqueo

1. Prueba un pasador y un seguro. Comprueba el deslizamiento y el enganche antes de imprimir la serie.
2. Alinea las bisagras. Inserta los pasadores desde los extremos hacia el centro siempre que sea posible. Comprueba que los soportes vecinos dejen libre el recorrido de inserción.
3. Monta el orificio cerrado de cada cierre en el pasador superior. La pestaña apunta hacia abajo y engancha en el inferior. Monta el asa y asienta la junta de manera uniforme.
4. En **Pasadores y seguros**, activa **Imprimir seguros en R**. **Detalle del montaje** aísla una pareja. Puedes descargar un solo seguro STL. Dos bisagras y dos cierres requieren seis seguros idénticos. El asa en la base añade otros dos.
5. Introduce la pata recta en el orificio, con el muelle del lado de la punta libre. Presiona hasta que el diente supere la cara opuesta. Tira suavemente para comprobar el bloqueo. Para retirarlo, separa un poco el muelle y tira del aro.
6. Orienta los aros de las bisagras hacia la base. En cada cierre, coloca el aro superior hacia arriba y el inferior hacia abajo. Abre despacio y comprueba que los pasadores no arrastren los seguros contra la tapa.

Si entra con dificultad, limpia el orificio y aumenta ligeramente la holgura. Si se sale, revisa el diente. Puedes ajustar su saliente, el ancho del muelle y la altura del aro. También puedes usar una chaveta metálica o un alambre de 0,6–0,8 mm doblado después de insertarlo en el orificio de 1 mm. Aleja los extremos de las piezas móviles. Con cargas pesadas usa herrajes metálicos y prueba el conjunto. La capacidad de carga y la estanqueidad no están certificadas.

## Exportación y reapertura

**Exportar → STL → Todas las piezas** crea un ZIP con un archivo por forma. El sufijo `_x8` indica ocho copias. Consulta `assembly.txt` y conserva `settings.json`. También puedes exportar una pieza suelta. STEP guarda sólidos separados en posición cerrada con el ángulo de asa elegido, sin historial de operaciones. Ocultar piezas no cambia la exportación. **Guardar** y **Cargar** usan JSON, incluidas las versiones anteriores 1 y 2.

## Código y créditos

Edita `src/` y las guías en `docs/`. Ejecuta `node src/test.cjs` y después `node src/build.cjs`. Publica el nuevo `index.html` mediante GitHub Pages desde la raíz de la rama main.

ParaBox adapta [Rugged Box (Parametric) de Whity](https://www.printables.com/model/258431-rugged-box-parametric), basado en el trabajo de Yanev. Reconoce la autoría, indica los cambios y comparte las geometrías derivadas bajo la misma [licencia no comercial CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
