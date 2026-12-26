Implementa esta página siguiendo el esqueleto.

- La jerarquía, el orden y las proporciones ya los decidió una persona. No agregues, quites ni reordenes bloques.
- data-size es ancho relativo al padre por alto aproximado. Son proporciones de escritorio, no píxeles fijos.
- data-layout dice cómo se acomodan los hijos. "rows 3+2" es una fila de 3 y otra de 2.
- data-align es la posición horizontal dentro del padre. data-overlap marca bloques encimados a propósito.
- data-note es una instrucción para ese bloque.
- Los atributos data- son instrucciones: no los dejes en el código final.
- El estilo visual y los textos no están definidos aquí. Si algo es ambiguo, pregunta.

```html
<body data-size="1440 x 2000px" data-layout="column">
  <header data-size="100% x 80px" data-layout="row">
    <a data-size="11% x 32px" data-note="nombre del negocio"></a>
    <nav data-size="39% x 48px" data-note="4 enlaces"></nav>
  </header>
  <section data-size="100% x 560px" data-layout="row">
    <div data-size="39% x 496px" data-layout="column">
      <h1 data-size="100% x 96px"></h1>
      <p data-size="100% x 96px"></p>
      <button data-size="29% x 48px" data-align="left" data-note="reservar cita"></button>
    </div>
    <img data-size="54% x 496px">
  </section>
  <section data-size="100% x 760px" data-layout="rows 1+3+2" data-note="servicios">
    <h2 data-size="96% x 48px" data-align="center"></h2>
    <article data-size="31% x 304px" data-layout="column">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="31% x 304px" data-layout="column">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="31% x 304px" data-layout="column">
      <img data-size="100% x 160px">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 40px"></p>
    </article>
    <article data-size="47% x 312px" data-layout="column">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 160px"></p>
    </article>
    <article data-size="47% x 312px" data-layout="column">
      <h3 data-size="100% x 40px"></h3>
      <p data-size="100% x 160px"></p>
    </article>
  </section>
  <section data-size="100% x 440px" data-layout="row">
    <aside data-size="23% x 376px" data-note="horario y direccion"></aside>
    <form data-size="70% x 376px" data-layout="column" data-note="pedir cita">
      <input data-size="100% x 48px" data-note="nombre">
      <input data-size="100% x 48px" data-note="telefono">
      <select data-size="100% x 48px" data-note="servicio"></select>
      <button data-size="16% x 48px" data-align="right" data-note="enviar"></button>
    </form>
  </section>
  <footer data-size="100% x 160px" data-note="solo una linea legal"></footer>
</body>
```
