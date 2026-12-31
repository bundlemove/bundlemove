<div align="center">

<img src="../web/logo.svg" width="96" alt="">

# Bundlemove: la app de mudanza compartida, en cualquier país

**¿Solo unos pocos muebles? Comparta la furgoneta y los gastos.**

[English](../README.md) · [Deutsch](../README.de.md) · [العربية](README.ar.md) · [Français](README.fr.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/check-es-dark.png">
  <img src="images/check-es-light.png" alt="El formulario con recogida, entrega, fechas y muebles">
</picture>

Bundlemove es una aplicación gratuita y de código abierto para transportar pocos muebles en cualquier país, o entre dos países si una furgoneta puede llegar. Es una **mudanza compartida**, también llamada grupaje: sus cosas viajan en una furgoneta que ya va en su dirección, y usted paga solo su parte. La aplicación funciona en su propio ordenador, en español, alemán, inglés, árabe y francés. No necesita inteligencia artificial, aunque también se puede usar desde Claude, Cursor o Codex.

> [!NOTE]
> Ya puede usar Bundlemove para una mudanza real: la aplicación encuentra empresas de mudanzas cerca y redacta su solicitud, y usted la envía desde su propio correo. Para juntar su carga con la de otras personas hace falta un servicio. Todavía no hay ninguno público.

## Cómo funciona

1. **Rellene el formulario.** Indique la recogida, la entrega, los días y los muebles. Verá cuánto espacio ocupan y un precio orientativo.
2. **Revise qué se comparte.** Su nombre, teléfono y dirección se quedan cifrados en su ordenador. Los transportistas ven un número aleatorio, la zona aproximada, los pisos, las fechas y la lista de cosas.
3. **Pregunte a transportistas de la zona.** La aplicación los busca en OpenStreetMap y prepara el mensaje. Usted anota los precios que recibe y elige. En algunos países hay pocas empresas registradas o ninguna, pero siempre puede añadir una.
4. **Con un servicio, acepte su parte o rechácela.** El transportista da un precio por toda la furgoneta y cada carga paga lo que le corresponde. Usted envía su dirección solo cuando todos han aceptado.

Si 14 días antes de la fecha no hay ninguna oferta, la aplicación le avisa. Para eso tiene que estar abierta.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/privacy-es-dark.png">
  <img src="images/privacy-es-light.png" alt="Dos columnas: lo que se queda en este ordenador y lo que reciben Bundlemove y los transportistas">
</picture>

## Probarla

Necesita [Node.js](https://nodejs.org) 22.13 o posterior. Con Git instalado, basta una línea:

```bash
npx github:bundlemove/bundlemove demo
```

O descargue el proyecto completo. Los comandos son iguales en Windows, macOS y Linux.

```bash
git clone https://github.com/bundlemove/bundlemove.git
cd bundlemove
npm run demo
```

La demo se abre en el navegador, y nada de lo que escriba en ella sale de su ordenador. Puede cambiar el idioma en la parte superior de la página. Para su propio transporte, use `npm start`.

## Conviene saber

- Una furgoneta tiene que poder ir de la recogida a la entrega. Los transbordadores cuentan.
- Los precios son estimaciones en moneda local según el volumen y la distancia, no ofertas. Fuera de Alemania son un cálculo aproximado con cifras del Banco Mundial.
- Está pensada para cargas de hasta unos 15 m³.
- Bundlemove pone en contacto a personas y transportistas. No es una empresa de mudanzas: el contrato se firma con el transportista.
- Los mensajes a los transportistas se escriben en el idioma del país si es uno de los cinco de la app, y si no, en inglés.

## Más información

En inglés: [README completa](../README.md), [privacidad](privacy.md), [ayuda](troubleshooting.md) y [cómo contribuir](../CONTRIBUTING.md). ¿Una frase en español suena rara? [Díganoslo](https://github.com/bundlemove/bundlemove/issues/new?template=data.yml).

Licencia: [AGPL-3.0](../LICENSE).
