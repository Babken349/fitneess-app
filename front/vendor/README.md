# vendor

Локальные библиотеки и шрифты (CDN запрещён, ТЗ 4.1).

* `chart.umd.min.js` — **Chart.js 4.4.7** (MIT), UMD-сборка из пакета `chart.js`, папка `dist/` (`chart.umd.js`).
  Лицензия: `chart.js-LICENSE.md`. Подключается через `src/js/components/chart-defaults.js`.
  Обновление: `npm pack chart.js@4` и копия `package/dist/chart.umd.js` сюда под этим именем.
* `fonts/` — **Inter 5.3.0** (OFL), woff2 для кириллицы и латиницы, начертания 400, 600, 700
  (из пакета `@fontsource/inter`). Подключены через `@font-face` в `src/styles/base.css`.
