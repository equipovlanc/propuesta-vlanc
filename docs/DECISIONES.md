# Decisiones

Registro de las decisiones que condicionan el trabajo futuro: qué se decidió, por
qué, y qué implica. **Leer antes de proponer un cambio de fondo.** Las marcadas
como *cerrada* no se reabren salvo que Jose lo pida explícitamente.

Las decisiones de aquí no se repiten en otros documentos: el resto de la
documentación enlaza a esta página.

---

<a id="d1"></a>
## D1 · Un interruptor sin valor significa VISIBLE
**2026-06-10 · cerrada**

Todos los interruptores de visibilidad se leen con `isActive !== false`, nunca con
`isActive === true` ni `if (isActive)`.

**Por qué.** Los campos booleanos nuevos no existen en el contenido que ya estaba
guardado, y Sanity los devuelve como `undefined`. Si el código exigiera `true`, el
día que se añade un interruptor desaparecería de golpe todo el contenido anterior,
y haría falta una migración obligatoria antes de desplegar.

**Consecuencias.**
- Añadir interruptores nunca requiere migrar datos. Las migraciones del proyecto son
  cosméticas y opcionales.
- `initialValue: true` en el esquema solo afecta a los elementos creados a partir de
  entonces, no al contenido existente. Es esperado, no un fallo.
- Efecto secundario: en el Studio un interruptor sin valor se dibuja **apagado**
  aunque el contenido se muestre. De ahí las migraciones de relleno.

---

<a id="d2"></a>
## D2 · Los bloques se copian; nunca se comparten por referencia
**2026-09-09 · cerrada**

Las fases, las garantías y los servicios premium siguen viviendo **dentro** de cada
documento `proposal`. Para reutilizarlos entre propuestas se usa el Copy/Paste
nativo del Studio, y a partir de ahí cada copia es independiente. No se convierten
en documentos propios referenciados.

**Por qué.** Los datos reales demuestran que esos bloques ya son clones que han
divergido: el mismo `_key` aparece en 17 propuestas con textos distintos — "Tu
**hogar** / **sede** / **negocio** como nunca lo imaginaste", "Proceso de creación
de **hogares** / **negocios**", "**5.** FASE OBRA" frente a "**6.** FASE OBRA".
Compartirlos de verdad obligaría a que todas las propuestas dijeran lo mismo y
**alteraría retroactivamente propuestas ya enviadas a clientes**.

**Consecuencias.**
- No proponer tipos de documento compartidos ni `type: 'reference'` para estos bloques.
- Si hiciera falta reutilizar más, la respuesta es Copy/Paste o un documento plantilla
  del que se copia, nunca un vínculo vivo.
- Cada propuesta enviada queda congelada en el tiempo por sí sola, que es lo que
  interesa en un documento contractual.

---

<a id="d3"></a>
## D3 · Los identificadores de diapositiva no se mueven al ocultar elementos
**2026-08-28 · cerrada**

Cuando se filtran elementos ocultos de una lista, el `id` de la diapositiva se
construye con la posición **original** en Sanity, y solo el número de página usa la
posición visible.

**Por qué.** Los enlaces del índice guardan el `id` como texto libre. Si los `id` se
recalcularan sobre la lista filtrada, desactivar un servicio haría que un enlace a
`premium-3` abriese otro servicio distinto, sin dar ningún error.

**Consecuencias.** Un enlace del índice que apunte a un elemento desactivado
simplemente no hace nada, que es el fallo seguro. Mejor eso que llevar al cliente a
la página equivocada.

---

<a id="d4"></a>
## D4 · Las migraciones se ejecutan con el CLI de Sanity, sin tokens
**2026-08-28 · cerrada**

Se entregan como archivo en `sanity/migrations/` para copiar a `<studio>/migrations/`
y se ejecutan con `npx sanity migration run <id>`, que usa la sesión de
`sanity login`.

**Por qué.** No obliga a Jose a crear ni custodiar tokens de escritura, el simulacro
es el modo por defecto, el CLI pide confirmación del dataset antes de escribir y
alcanza también los borradores.

**Consecuencias.** Se mantiene `sanity/migrations/set-premium-isactive.mjs` como
alternativa con token, ejecutable desde este repo sin tocar el Studio, para casos en
los que no se quiera pasar por la carpeta del Studio.

---

<a id="d5"></a>
## D5 · El esquema se copia a mano entre dos repos separados
**Condición de partida del proyecto**

El Studio vive en `C:\Users\jgont\VLANC\WEB\propuestasvlanc(SANITYSTUDIO)`, fuera de
este repo. La carpeta `sanity/` de aquí es un buzón de intercambio, no el esquema en
producción.

**Consecuencias.**
- El esquema puede divergir entre las dos copias. Conviene comprobarlo al empezar
  cada sesión (ver [CLAUDE.md](../CLAUDE.md#rutina-de-sesión)).
- Los tipos de documento nuevos habría que registrarlos en el `sanity.config.ts` del
  Studio, que no está en este repo. Hasta ahora no ha hecho falta: todo cuelga del
  único tipo `proposal`.
- Desde [D11](#d11), la comprobación de los dos repos exige que las dos copias sean
  idénticas.

---

<a id="d13"></a>
## D13 · En VIVE VLANC, vista propia a la derecha del formulario, ligada diapositiva a diapositiva
**2026-12-09 · cerrada** · La «Vista en vivo» (Presentation) la sustituye [D13](#d13); lo demás sigue en pie.

Jose: «me pareceria que el indice de campos estuviera mas ligado a la pagina concreta, es decir, si cambio de
diapositiva en la ventana de vista en la de formularios voy al primer punto de esta y viceversa, conforme voy
avanzando en el formulario va cambiando y bajando la web» y «puede estar lo que es la visualizacion de la web a
la derecha del todo y el frmulario en medio». Aprobó la especificación con «aprobada»
([specs/vista-ligada.md](specs/vista-ligada.md)).

**Qué.** En el espacio VIVE VLANC, las columnas son lista | formulario | web, dentro de «Propuestas». La web y el
formulario se siguen en los dos sentidos, por sección y por elemento (fase, fase de inversión, servicio premium).
Sustituye a la «Vista en vivo» de Presentation de D12. El Clásico no cambia.

**Por qué.** Presentation tiene un orden de columnas fijo y no sabe en qué diapositiva está la web. Con una vista
propia, los dos lados son código nuestro y hablan por `postMessage`.

**Consecuencias.**
- La consulta de la web vive en `sanity/consulta.ts` y se copia al Studio como el esquema; la comprobación exige
  que sean idénticas.
- La tabla diapositiva → pestaña está en el Studio. Si cambian los ids de diapositiva en `App.tsx` o las pestañas,
  hay que actualizarla.

---

<a id="d12"></a>
## D12 · Studio con dos espacios: Clásico y VIVE VLANC con vista en vivo, sin «pincho y edito»
**2026-12-09 · cerrada**

- Jose: «seguir pudiendo usar la pagina de sanity como hasta ahora, pero tenerla tambien en version mejorada, con
  visualizacion de cambios en tiempo real y organizacion en orden exactamente igual que los elementos van
  apareciendo en la web, sin perder ninguna funcion de las que ahora tenemos, y con los colores y logo de marca
  vive vlanc.» Y después: «el pincho y edito no es necesario, con tener los cambios en la ventana en tiempo real es
  suficiente.»

El Studio tiene dos espacios de trabajo sobre los mismos datos: **Clásico**, sin cambios, y **VIVE VLANC**, con la
marca, una pestaña por diapositiva y la herramienta Presentation (vista en vivo de los borradores). Ver
[SANITY.md](SANITY.md#los-dos-espacios-de-trabajo-del-studio).

**Por qué sin stega.** El «pincho y edito» mete caracteres invisibles en los textos, y la web los mide para
encajarlos (Trabajos Contemplados, letra pequeña, Servicios Premium) y los usa en enlaces, vídeos y teléfonos.
Jose no lo necesita, así que no se corre ese riesgo.

**Consecuencias.**
- La web carga `sanity/live.tsx` solo dentro del iframe del Studio, aparte del paquete principal.
- Las pestañas van por encima del esquema (`vive/pestanas.ts` del Studio): el esquema sigue idéntico en los dos
  repos, sin migración. Un campo de primer nivel nuevo hay que añadirlo también allí.
- Con varios espacios, Sanity exige una dirección para cada uno: el Clásico pasa de `/` a `/clasico`. Los enlaces
  antiguos a una propuesta concreta dejan de valer (muestran «Workspace not found» con un botón que lleva al
  Clásico); la raíz sigue llevando al Clásico.
- No volver a proponer el «pincho y edito» salvo que Jose lo pida.

---

<a id="d11"></a>
## D11 · Método común en los dos repos, y el esquema idéntico se comprueba
**2026-12-04 · cerrada**

- Jose: «Pon este proyecto al día con el método común […] sin crear repos nuevos y sin
  pisar lo que ya existe. […] El comprobar tiene que usar npm run lint y npm run build, y
  además verificar que el esquema de los dos repos es idéntico.»

El proyecto adopta la plantilla común. **La web lleva el método completo**: ROADMAP,
BITÁCORA y `scripts/comprobar.py`, además de lo que ya había. CHANGELOG sigue siendo el
registro de cada cambio y de lo que le toca a Jose en el Studio; la BITÁCORA, una línea por
sesión que enlaza a él. **El Studio es un repo satélite**, con comprobación y CI propias y
`docs/` que remiten aquí.

**Consecuencias.**
- `scripts/esquema_igual.py`, el mismo fichero en los dos repos, deja en rojo la
  comprobación si los esquemas difieren, y solo avisa de las migraciones sin copiar (D9).
- La CI de la web baja el Studio con una clave de despliegue de solo lectura (secreto
  `STUDIO_DEPLOY_KEY`); la CI del Studio no compara. Por eso, **al cambiar el esquema se
  sube primero el Studio y después la web**.
- Las decisiones nuevas llevan la frase de Jose. Las anteriores (D1–D10) se quedan como estaban.

---

<a id="d6"></a>
<a id="d10"></a>
## D10 · Si el contenido no cabe: encoger poco, y luego paginar sin partir bloques
**2026-10-06 · cerrada**

El orden es siempre el mismo: que quepa tal cual, si no encoger hasta **2px**, y si
con eso no basta **volver al tamaño original** y repartir en varias páginas.

Lo que se reparte nunca es texto suelto, sino el **bloque completo** con su título:
un cuerpo de texto no se corta jamás por la mitad y un título nunca se queda solo al
final de una página. Los botones cierran la sección, así que van en la última página;
la cabecera se repite en todas.

**Por qué.** Es un documento contractual que el cliente puede imprimir: un texto
notablemente más pequeño que el resto de la propuesta canta, y un párrafo cortado a
mitad de página parece un fallo. Dos píxeles pasan desapercibidos; cuatro no.

**Consecuencias.**
- El reparto se calcula **antes** de construir las diapositivas (en `App.tsx`, como
  la letra pequeña), porque el número de páginas cambia la numeración, la
  navegación y la impresión.
- Al decidirse de una vez, el componente no mide nada en vivo: no depende de las
  animaciones de entrada ni del instante en que se monta. **No volver** a medir
  dentro del componente en estos casos.
- Hay que esperar a `document.fonts.ready` antes de medir.
- Un bloque que por sí solo no quepa se queda en su página y desborda: partirlo está
  descartado, y una página vacía sería peor.

---

<a id="d9"></a>
## D9 · Las migraciones cosméticas no se ejecutan
**2026-10-06 · cerrada**

Solo se ejecutan las migraciones **imprescindibles**, es decir, las que sin ellas
dejan contenido inaccesible o impiden usar una función nueva. Las que únicamente
sirven para que un interruptor se vea encendido en el Studio se escriben, se dejan
disponibles y **no se lanzan**.

Caso en vigor: `activar-botones.ts` queda sin ejecutar. En el Studio los
interruptores de botones se ven apagados aunque los botones sí se muestren; es el
comportamiento esperado por [D1](#d1), no un fallo.

**Por qué.** Decisión de Jose: toda escritura masiva sobre `production` tiene un
riesgo, por pequeño que sea, y aquí no compra nada funcional.

**How to apply:** no volver a ofrecerla en cada sesión. Al añadir interruptores
nuevos, entregar la migración de relleno si se quiere, pero presentarla como
opcional y darla por descartada salvo que Jose la pida.

---

<a id="d8"></a>
## D8 · Cambiar el tipo de un campo se hace con un campo nuevo, nunca in situ
**2026-10-06 · cerrada**

Cuando un campo necesita cambiar de forma (de texto suelto a lista, de objeto a
array de objetos), **no se cambia el `type` del campo existente**. Se añade uno
nuevo, el antiguo se queda de reserva mientras el nuevo esté vacío, y el esquema
oculta el antiguo en cuanto el nuevo tiene contenido.

Casos aplicados: `investment.phases` frente a los campos sueltos de inversión (D7),
y `premiumServices.services[].prices` frente a `price`.

**Por qué.** Cambiar el `type` de un campo que ya tiene datos hace que el Studio
marque el contenido existente como inválido y ofrezca borrarlo, y rompe la web en
el hueco entre desplegar y migrar. Con un campo nuevo, la web funciona igual antes
y después de migrar, el despliegue y la migración dejan de depender el uno del
otro, y deshacer es tan fácil como vaciar el campo nuevo.

**Consecuencias.**
- Las migraciones de este proyecto son **aditivas**: copian, no mueven ni borran.
- Queda contenido duplicado en el documento (el viejo y el nuevo). Es el precio a
  pagar, y no estorba porque el antiguo está oculto.
- No limpiar nunca los campos de reserva sin comprobar antes que **todas** las
  propuestas, borradores incluidos, usan ya el campo nuevo.

---

<a id="d7"></a>
## D7 · La inversión es un array de fases, con los campos antiguos de reserva
**2026-10-06 · cerrada**

`investment.phases[]` contiene una página completa por fase. Los campos antiguos
(`introduction`, `tableRows`, `prices`…) **no se han borrado**: mientras `phases`
esté vacío hacen de fase 1, y en cuanto hay fases se ocultan solos en el Studio.

**Por qué.** Permite desplegar la web antes de migrar el contenido sin que nada se
caiga, y deja la migración como un paso reversible: si algo sale mal, se borra el
array `phases` y todo vuelve al comportamiento anterior. Los campos de una fase se
definen **una sola vez** en el esquema (`camposDeFaseInversion`) y se reutilizan en
los dos sitios, así que no pueden divergir.

**Consecuencias.**
- La migración `inversion-a-fases.ts` es aditiva: copia, no mueve.
- No borrar los campos heredados del esquema sin comprobar antes que todas las
  propuestas, borradores incluidos, tienen ya su array `phases`.
- `title` y `locationDate` siguen siendo únicos para toda la sección, porque los
  leen también Ofertas Especiales, Forma de Pago y la letra pequeña.

---

<a id="d6"></a>
## D6 · Interruptor para los botones de contenido, no para los de interfaz
**2026-09-15 · cerrada**

Llevan interruptor los botones que forman parte del discurso de la propuesta: vídeo
y garantías de cada fase, garantía del paso 3, servicio premium, enlace web, iconos
de redes y botón de imprimir.

**No lo llevan** los controles del reproductor de vídeo, las × de cerrar popups, los
enlaces del índice y la navegación de la cabecera.

**Por qué.** Son mecanismos de la interfaz: ocultarlos dejaría al cliente en páginas
sin salida. Los teléfonos de contacto tampoco lo llevan porque no son enlaces
clicables; basta con borrar el número.

**Consecuencias.** Al desactivar un botón, su texto se conserva en Sanity para poder
reactivarlo sin reescribirlo. Si se ocultan todos los botones de una fase, la fila
entera desaparece y no deja hueco.
