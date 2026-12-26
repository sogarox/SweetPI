Implementa esta página siguiendo el esqueleto.

- La jerarquía, el orden y las proporciones ya los decidió una persona. No agregues, quites ni reordenes bloques.
- data-size es ancho relativo al padre por alto aproximado. 100% es todo el ancho disponible. Son proporciones de escritorio, no píxeles fijos.
- data-layout dice cómo se acomodan los hijos. "rows 3+2" es una fila de 3 y otra de 2.
- data-space-y y data-space-x son los espacios vacíos de un contenedor, en px: antes, entre y después de sus hijos. "between 16/16/120" son tres separaciones en orden. Con varias filas, | separa cada fila.
- Un espacio grande es intencional. Consérvalo donde está: no centres el contenido ni repartas el espacio sobrante.
- data-align es la posición horizontal dentro del padre y data-valign la vertical dentro de su fila. data-overlap marca bloques encimados a propósito.
- data-note es una instrucción para ese bloque.
- Los atributos data- son instrucciones: no los dejes en el código final.
- El estilo visual y los textos no están definidos aquí. Si algo es ambiguo, pregunta.

```html
<body data-size="1440 x 2000px" data-layout="column">
  <header data-size="100% x 80px" data-layout="row" data-space-y="top 16, bottom 16" data-space-x="left 32, between 648, right 32">
    <a data-size="11% x 32px" data-valign="center" data-note="nombre del negocio"></a>
    <nav data-size="39% x 48px" data-note="4 enlaces"></nav>
  </header>
  <section data-size="100% x 560px" data-layout="row" data-space-y="top 32, bottom 32" data-space-x="left 32, between 32, right 32">
    <div data-size="39% x 496px" data-layout="column" data-space-y="top 64, between 16, bottom 160" data-space-x="left 16, right 16">
      <h1 data-size="100% x 96px"></h1>
      <p data-size="100% x 96px"></p>
      <button data-size="29% x 48px" data-align="left" data-note="reservar cita"></button>
    </div>
    <img data-size="54% x 496px">
  </section>
  <section data-size="100% x 760px" data-layout="rows 1+3+2" data-space-y="top 32, between 16, bottom 32" data-space-x="left 32, right 32 | left 32, between 16, right 32 | left 32, between 16, right 32" data-note="servicios">
    <h2 data-size="96% x 48px" data-align="center"></h2>
    <article data-size="31% x 304px" data-layout="column" data-space-y="top 16, between 16, bottom 16" data-space-x="left 16, right 16">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="31% x 304px" data-layout="column" data-space-y="top 16, between 16, bottom 16" data-space-x="left 16, right 16">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="31% x 304px" data-layout="column" data-space-y="top 16, between 16, bottom 16" data-space-x="left 16, right 16">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="47% x 312px" data-layout="column" data-space-y="top 16, between 16, bottom 80" data-space-x="left 16, right 16">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 160px"></p>
    </article>
    <article data-size="47% x 312px" data-layout="column" data-space-y="top 16, between 16, bottom 80" data-space-x="left 16, right 16">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 160px"></p>
    </article>
  </section>
  <section data-size="100% x 440px" data-layout="row" data-space-y="top 32, bottom 32" data-space-x="left 32, between 32, right 32">
    <aside data-size="23% x 376px" data-note="horario y direccion"></aside>
    <form data-size="70% x 376px" data-layout="column" data-space-y="top 16, between 16/16/120, bottom 16" data-space-x="left 16, right 16" data-note="pedir cita">
      <input data-size="100% x 48px" data-note="nombre">
      <input data-size="100% x 48px" data-note="telefono">
      <select data-size="100% x 48px" data-note="servicio"></select>
      <button data-size="16% x 48px" data-align="right" data-note="enviar"></button>
    </form>
  </section>
  <footer data-size="100% x 160px" data-note="solo una linea legal"></footer>
</body>
```
