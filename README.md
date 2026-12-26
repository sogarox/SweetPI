# SweetPI

Un canvas para bajar la idea de un layout web antes de que se te vaya, y pasársela a un agente con la estructura ya decidida.

Estado: prototipo. Lo que dice "hoy" ya funciona. Lo que falta está en [Límites](#límites) y [Por decidir](#por-decidir).

## Para qué existe

Cuando un agente diseña el esqueleto de una página, suele salir genérico. SweetPI separa el trabajo: la persona decide qué bloques hay, dónde van y qué contiene a qué. El agente lo implementa.

No es un constructor de páginas ni un editor de diagramas. No produce el sitio final ni define colores, tipografías o textos.

## Principios

1. **La mano no espera.** Toda acción de armado tiene tecla. El mouse sirve para dar posición y tamaño.
2. **Las teclas no se mueven solas.** Una tecla hace siempre lo mismo hasta que tú la cambies, para que la memoria muscular sirva.
3. **Fácil de empezar, difícil de dominar.** Con un número y arrastrar ya dibujas. Lo rápido sale de encadenar teclas.
4. **Arquitectura web, no dibujos.** Cada bloque es un tag HTML con padre e hijos.
5. **Sin gamificar.** Se parece a un juego de pelea en cómo se controla. No hay puntos, niveles ni logros.

## Abrirlo

1. Descarga el proyecto con **Code > Download ZIP** y descomprímelo, o clónalo.
2. Abre `index.html` en el navegador.

No hay que instalar nada y no usa servidor.

## Conectarlo a un agente (MCP)

Con el MCP, el agente lee el layout sin que lo copies. Necesitas [Node.js](https://nodejs.org) y un agente que acepte servidores MCP locales. Agrega esto a su configuración, con la ruta donde tengas SweetPI:

```json
{
  "mcpServers": {
    "sweetpi": { "command": "node", "args": ["C:/ruta/a/SweetPI/mcp.js"] }
  }
}
```

1. Reinicia el agente. Al arrancar, abre SweetPI en [localhost:4173](http://localhost:4173).
2. Dibuja ahí. La barra dice **Listo para el agente** cuando el layout quedó guardado.
3. Pídele: "haz esta página con mi layout de SweetPI".

El agente tiene una sola herramienta, `get_layout`, y es de solo lectura. Recibe lo mismo que copia C, más los avisos semánticos.

- El layout queda en `.sweetpi/layout.json`, dentro de tu carpeta de usuario. Solo se guarda el último.
- Todo pasa en tu equipo. El servidor no acepta conexiones de otros equipos ni de otras páginas web.
- Funciona solo desde `localhost:4173`. En GitHub Pages o abriendo `index.html` directo, usa C para copiar.
- Cada dirección guarda su propio layout en el navegador: lo que dibujes en una no aparece en otra.
- `SWEETPI_PORT` cambia el puerto.

## Controles

Estas son las teclas originales. Dependen de su posición física, así que no cambian con el idioma del teclado, y [se pueden cambiar](#cambiar-teclas).

### Tags

| Tecla | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|---|---|---|---|---|---|---|---|---|---|---|
| Sola | `div` | `header` | `nav` | `main` | `section` | `h1`-`h6` | `p` | `img` | `button` | `footer` |
| Con Shift | `article` | `aside` | `form` | `input` | `ul` | `a` | `table` | `video` | `select` | `dialog` |

| Gesto | Resultado |
|---|---|
| Número y arrastrar | Dibuja el bloque |
| Número y clic | Llena el hueco donde hiciste clic |
| Número dos veces rápido | Llena el hueco bajo el cursor (300 ms entre toques) |
| Mantener el número y arrastrar varias veces | Dibuja varios seguidos |
| Otro número mientras arrastras | Cambia el tag de lo que estás dibujando |

### Comandos

| Tecla | Acción | Con Shift |
|---|---|---|
| Q | Seleccionar el padre | Seleccionar los hijos |
| W | Envolver la selección en un `div` | |
| E | Estirar hasta llenar el espacio libre | Estirar junto con el contenido |
| R y número | Cambiar el tag. `R6` usa el nivel de título actual | |
| M | Pasar al siguiente nivel de título, hasta `h6` | |
| N | Volver al nivel anterior, hasta `h1` | |
| T o Enter | Escribir el texto que se ve y la nota para el agente | |
| A y número | Agregar adentro de cada bloque seleccionado, o en la página si no hay selección | |
| S y número | Dividir en columnas (0 es 10) | Dividir en filas |
| D sostenida y clic | Duplicar hacia el lado donde esté el mouse | |
| F | Cambiar los hijos entre fila y columna, sin aplastar el contenido | |
| G | Prender o apagar el snapping, también mientras arrastras | |
| Z, o Ctrl+Z | Deshacer | Rehacer |
| Y, o Ctrl+Y | Rehacer | |
| X | Cambiar el texto entre exacto y de guía | |
| º sostenida y F | Cambiar filas por columnas conservando las proporciones | |
| Suprimir | Borrar la selección | Limpiar la página |
| C | Copiar el layout completo para el agente | |
| Ctrl+C, Ctrl+X | Copiar o cortar los bloques seleccionados | |
| Ctrl+V | Pegar los bloques donde esté el mouse | |
| V | Ver toda la página | |
| B | Alargar la página 256 px | Acortarla |
| H | Mostrar u ocultar las teclas en pantalla | |

Mientras sostienes Shift, el panel cambia solo los textos de las teclas que hacen otra cosa.

### Mover, seleccionar y navegar

| Entrada | Acción |
|---|---|
| Tab, Shift+Tab | Bloque hermano siguiente, anterior |
| Shift+clic | Sumar o quitar de la selección |
| Arrastrar en un espacio vacío | Seleccionar varios |
| Flechas | Mover 8 px, o 1 px con el snapping apagado |
| Shift+flechas | Cambiar el tamaño |
| Arrastrar un borde | Cambiar el tamaño sin tocar el contenido |
| Shift y arrastrar un borde | Cambiar el tamaño junto con el contenido |
| Mantener Alt | Invertir el snapping mientras lo mantienes |
| Rueda, o Espacio y arrastrar | Desplazar el lienzo |
| Ctrl+rueda | Zoom |
| Esc | Cancelar la acción en curso o soltar la selección |

### Nivel de los títulos

Debajo del 6 se ve el nivel con el que va a salir el próximo título. **M** avanza y **N** retrocede, también mientras dibujas.

- Después de dibujar un `h1` pasa solo a `h2`, porque una página lleva un solo `h1`.
- Si haces clic en un título, M y N también lo cambian a él.
- Un título recién dibujado no cambia aunque siga seleccionado. Así dibujas uno, cambias de nivel y sigues con el próximo.

### Cambiar el tamaño

- **El contenido conserva su tamaño.** Sostén Shift para estirarlo con el padre. Puedes presionarlo o soltarlo a mitad del arrastre.
- **Un padre no se achica más allá de su contenido**, para que ningún bloque se salga de él. Con Shift sí, porque el contenido se achica también.
- **Varios bloques a la vez:** selecciónalos y arrastra un borde del recuadro punteado. Las separaciones de hasta 16 px no cambian.
- **Si seleccionas un padre y sus hijos**, se estiran todos los seleccionados.

### Duplicar

Sostén **D** con algo seleccionado. Una flecha apunta hacia el lado del mouse (arriba, abajo, izquierda o derecha) y una silueta muestra dónde caerá la copia.

- **Clic:** pone la copia y la deja seleccionada. Si haces clic varias veces sin soltar D, salen copias seguidas hacia el mismo lado.
- **Flecha del teclado:** copia hacia ese lado sin usar el mouse.
- **Varios bloques seleccionados:** se copian como un grupo.
- **Si hay algo en medio:** la copia lo salta y cae en el siguiente espacio libre.
- **Si no cabe:** la flecha se pone roja.
- **Soltar D sin hacer clic:** no copia nada.

### Copiar y pegar bloques

C y Ctrl+C son cosas distintas. **C** copia el layout completo como texto, para el agente. **Ctrl+C** copia solo los bloques seleccionados, para pegarlos dentro de SweetPI, y no toca lo que copiaste con C.

- Los bloques se copian con todo lo que tienen adentro: textos, notas y niveles.
- Ctrl+V los pega en el contenedor que esté debajo del mouse. Si no caben ahí, busca en el que lo rodea.
- Nunca caen encima de otro bloque: van al espacio libre más cercano.
- Siguen copiados aunque recargues la página.

### Modo borrado

Sostén **Ctrl** y el cursor borra. Al soltarlo, todo vuelve a la normalidad. Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+Z y Ctrl+Y funcionan normal.

- **Pasar por encima:** marca en rojo lo que se va a borrar, y la barra dice cuántos bloques hay adentro.
- **Clic:** borra ese bloque con todo su contenido.
- **Arrastrar:** borra los bloques sin contenido por los que pases. Los que tienen algo adentro no caen al barrer, para que no se vaya una columna entera por accidente.

Cada clic o barrido se deshace con una sola Z.

### Cambiar teclas

El botón **Cambiar teclas** abre un modo aparte. Fuera de él ningún clic mueve una tecla, y dentro el lienzo no responde.

1. Haz clic en el tag o comando.
2. Presiona la tecla nueva. Esc cancela.
3. Termina con **Listo** o con Esc.

- Si la tecla está ocupada, las dos acciones se intercambian y la barra dice cuáles.
- Sirven las letras, los números y los signos, incluida la ñ. Se pueden mezclar tags y comandos.
- Shift + tecla sigue a su tecla: si pasas `div` a la J, `article` queda en Shift+J.
- No se pueden cambiar Ctrl, Alt, Shift, Tab, Enter, Esc, Espacio, Suprimir ni las flechas.
- Después de S, los números cuentan siempre como cantidad, aunque tengan otra acción.
- **Volver a las originales** pide un segundo clic para confirmar.

Se guardan en el navegador.

### Un combo de ejemplo

Con la página vacía y sin mouse:

`A2 A0 A5` `Tab Tab` `S3` `A8 A6 A7 A9` `C`

1. Pone `header`, `footer` y `section`.
2. Selecciona la `section`.
3. La divide en 3 columnas, que quedan seleccionadas.
4. Agrega imagen, título, texto y botón en las tres a la vez.
5. Copia el resultado.

## Cómo se decide la estructura

La jerarquía sale de la posición: el padre de un bloque es el contenedor más pequeño que lo encierra por completo. Si sacas un bloque de su contenedor, cambia de padre.

Pueden tener hijos: `div`, `header`, `nav`, `main`, `section`, `footer`, `article`, `aside`, `form`, `ul` y `dialog`.

El snapping se pega a bordes y centros de otros bloques y de la página, y a una separación de 16 px. Si no hay nada cerca, usa una rejilla de 8 px.

Al pasar de fila a columna con F, cada bloque conserva el alto de su contenido. Si no cabe, el contenedor y la página crecen y lo de abajo se corre. Al volver a fila, recuperan su alto.

Sosteniendo º, F no iguala: una barra de 25% junto a un bloque de 75% pasa a ser una franja de 25% sobre otra de 75%. Cambia los hijos directos y respeta el acomodo interno de cada uno. Repetirlo lo devuelve a como estaba.

## Texto y notas

T abre dos campos:

- **Texto que se ve:** por defecto es exacto y el agente debe copiarlo tal cual. El botón **Texto exacto** lo cambia a **Texto de guía**, que el agente usa solo como idea. X hace lo mismo sin abrir el editor. En el canvas, el texto de guía sale en cursiva.
- **Qué hace, o nota:** explica el bloque al agente. No aparece en la página.

Con varios bloques seleccionados solo se guarda el campo que cambies. En `img` el texto sale como `alt`, en `input` como `placeholder`, en `select` y `video` como `aria-label` y en `table` como título.

## Alto de la página

La página empieza en 1440 x 1024 px. B la alarga 256 px y Shift+B la acorta hasta donde llegue el contenido. También crece sola cuando F necesita espacio. No crece al dibujar ni al arrastrar.

## Avisos semánticos

SweetPI avisa cuando un bloque está metido donde su tag no corresponde. **Avisa, pero nunca bloquea.**

Hay dos niveles:

| | Grave | Leve |
|---|---|---|
| Qué es | Rompe el estándar HTML o cambia lo que recibe el agente | Es válido, pero raro |
| En el canvas | Borde rojo punteado, más grueso | Borde amarillo de puntos, más fino |
| Al seleccionar el bloque | La barra explica el problema | La barra explica el problema |
| Al copiar | Pregunta antes | Copia de una y dice cuántos quedaron |

Si hay al menos uno grave, al copiar aparece "¿Estás seguro? El layout contiene errores semánticos que pueden afectar su legibilidad". Los graves salen primero y los leves debajo, en pequeño.

| Tecla en el aviso | Acción |
|---|---|
| C o Enter | Copiar igual |
| Esc | Volver, con los bloques graves seleccionados |
| Otro comando o número | Cerrar el aviso y ejecutar esa tecla |

**Graves**

- `main` dentro de algo que no sea `div` o `form`.
- Más de un `main` en la página.
- `header` o `footer` dentro de otro `header` o `footer`.
- `form` dentro de otro `form`.
- Un bloque puesto sobre un tag que aquí no recibe hijos, como `button` sobre `p`. Parece que quedó adentro, pero el agente los recibe como hermanos. No se aplica sobre `img` ni `video`, porque poner texto encima de una imagen suele ser intencional.
- Texto suelto en un contenedor, como `main` o `section`. Debe ir en `h1`-`h6`, `p`, `a` o `button`.

**Leves**

- Texto suelto en un `div`.
- `header`, `footer` o `nav` dentro de un `nav`.
- `section` o `article` dentro de `nav`, `header` o `footer`.

## Lo que recibe el agente

`C` copia instrucciones y un esqueleto HTML. Las instrucciones le piden no agregar, quitar ni reordenar bloques, y decidir por su cuenta el estilo y los bloques sin texto. Solo pregunta si hay una contradicción o falta un dato que no se puede inventar. El esqueleto se ve así:

```html
<body data-size="1440 x 1024px" data-layout="column">
  <header data-size="100% x 80px"></header>
  <section data-size="100% x 784px" data-layout="row" data-space-y="top 16, bottom 16" data-space-x="left 16, between 16, right 16">
    <div data-size="48% x 752px" data-layout="column" data-space-y="top 16, between 16, bottom 270" data-space-x="left 16, right 16">
      <img data-size="100% x 338px">
      <h2 data-size="100% x 48px"></h2>
      <button data-size="23% x 48px" data-align="left"></button>
    </div>
    <div data-size="48% x 752px" data-layout="column" data-space-y="top 16, between 16, bottom 270" data-space-x="left 16, right 16">
      <img data-size="100% x 338px">
      <h2 data-size="100% x 48px"></h2>
      <button data-size="23% x 48px" data-align="left"></button>
    </div>
  </section>
  <footer data-size="100% x 160px" data-note="links legales"></footer>
</body>
```

| Atributo | Significado |
|---|---|
| `data-size` | Ancho relativo al padre y alto aproximado. 100% es todo el ancho disponible |
| `data-layout` | Cómo se acomodan los hijos: `row`, `column`, `rows 3+2` o `columns 1+3` |
| `data-space-y` | Espacio vacío en vertical: arriba, entre los hijos y abajo, en px |
| `data-space-x` | Lo mismo en horizontal. Con varias filas o columnas, `\|` separa cada una |
| `data-align` | Posición horizontal dentro del padre |
| `data-valign` | Posición vertical dentro de su fila, cuando es más bajo que ella |
| `data-overlap` | El bloque se encima con un hermano |
| `data-note` | Qué hace el bloque, escrito con T |
| `data-text-guide` | Texto de guía. El texto exacto va dentro del tag |

Si las separaciones no son iguales, van en orden: `between 16/16/120` significa que hay 120 px libres antes del último hijo. Las instrucciones le piden al agente conservar esos espacios donde están.

Son instrucciones para el agente y no deben quedar en el código final.

## Límites

- Una sola página de 1440 px de ancho. No hay versión móvil ni varias pantallas.
- El trabajo se guarda solo en ese navegador. No se puede guardar ni abrir como archivo.
- Mientras sostienes Ctrl, los atajos del navegador siguen activos. Ctrl+W cierra la pestaña, aunque el layout queda guardado.
- Solo se ha probado con dos agentes y un mismo layout de 37 bloques, a 1440 px. Los dos respetaron tags, orden y anidado. Sin los espacios en la salida (`pruebas/agente-1`), 20 bloques quedaron a más de 10 px de su altura. Con ellos (`pruebas/agente-2`), ninguno. Falta probar otros layouts y agentes.

## Por decidir

- [ ] ¿Los tags del 1 al 0 son los correctos y están en el orden correcto?
- [ ] ¿Qué teclas de la mano izquierda estorban o sobran?
- [ ] ¿Qué avisos cambian de nivel, sobran o faltan?
- [ ] ¿Cómo se maneja móvil: otra página, o reglas sobre la misma?
- [ ] ¿Solo web, o también escritorio?

## Código

Son HTML, CSS y JavaScript sin dependencias.

| Archivo | Contenido |
|---|---|
| `core.js` | Jerarquía, operaciones, avisos semánticos y exportación, sin interfaz |
| `app.js` | Teclado, mouse, snapping y dibujo en pantalla |
| `keys.js` | Teclas asignadas e intercambios, sin interfaz |
| `style.css` | Estilos |
| `server.js` | Servidor local que sirve la página y guarda el último layout |
| `mcp.js` | MCP que le entrega el layout al agente |
| `core.test.js` | Pruebas de `core.js` y `keys.js` |
| `mcp.test.js` | Pruebas del servidor y del MCP |

Para correr las pruebas, con Node instalado:

```powershell
node --test core.test.js mcp.test.js
```

## Licencia

[MIT](LICENSE)
