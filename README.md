# pasador-datos 🔀

Una extensión para Chrome para sacar datos de una página y mandarlos a otra sin copiar y pegar a mano.

Funciona con **recetas**: cada receta dice qué agarrar de la página (un título, un precio, la selección, una tabla) y qué hacer con eso (copiarlo, mandarlo por WhatsApp, compartirlo en X, llenar un formulario en otro sitio...).

Trae algunas armadas:
- **Compartir en X** el texto que marcaste con el link
- **Mandar por WhatsApp** la página
- **Copiar todos los links** de la página
- **Copiar la tabla para Excel** (la pegás y queda en columnas)
- **Producto de MercadoLibre → WhatsApp** con nombre y precio

## Cómo instalarla

Todavía no está en la tienda de Chrome, así que hay que cargarla a mano (es un minuto):

1. Arriba de todo en esta página: botón verde **Code** → **Download ZIP**, y lo descomprimís.
2. En Chrome entrá a `chrome://extensions`
3. Prendé el **Modo de desarrollador** (arriba a la derecha)
4. **Cargar descomprimida** → elegís la carpeta donde está el archivo `manifest.json`. Ojo que al descomprimir Windows suele meter una carpeta adentro de otra, tenés que elegir la de adentro.
5. Tocá el ícono del rompecabezas 🧩 y fijala para tenerla a mano

## Cómo se usa

Tocás el ícono y elegís una receta. El resultado queda copiado y, si la receta manda a algún lado, se abre solo.

### Hacer tus propias recetas

Lo más fácil: entrás a la página, tocás **🎯 Nueva receta desde esta página** y hacés clic en las partes que te interesan (el título, el precio, lo que sea). Le ponés nombre y guardar.

Después, en ⚙, podés editarla: cambiar cómo queda el texto final, hacer que se abra otra página con los datos, o que complete un formulario de otro sitio. Ahí mismo hay una ayudita de cómo se arma.

Las recetas se pueden exportar para pasárselas a otro.

## Cosas que no andan

- Si un sitio cambia su diseño, las recetas que hiciste para ese sitio pueden dejar de encontrar los datos. Se arreglan haciéndola de nuevo con 🎯.
- No funciona en las páginas internas de Chrome.
