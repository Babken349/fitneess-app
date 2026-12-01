import test from 'node:test';
import assert from 'node:assert/strict';
import { updateLineChart } from '../src/js/components/chart-defaults.js';

function fakeChart() {
  let updates = 0;
  return {
    data: { labels: ['Пн'], datasets: [{ data: [null] }] },
    options: { scales: { y: { min: 0, max: 1, ticks: { stepSize: 1 } } }, plugins: { tooltip: { callbacks: {} } } },
    update() { updates += 1; },
    get updates() { return updates; },
  };
}

test('updateLineChart подменяет данные, границы оси и подсказки, затем обновляет график', () => {
  const chart = fakeChart();
  updateLineChart(chart, {
    labels: ['Пн', 'Вт'], values: [72, null], tooltips: ['72 кг · 1 декабря', ''],
    yMin: 71.5, yMax: 72.5, step: 0.5,
  });
  assert.deepEqual(chart.data.labels, ['Пн', 'Вт']);
  assert.deepEqual(chart.data.datasets[0].data, [72, null]);
  assert.equal(chart.options.scales.y.min, 71.5);
  assert.equal(chart.options.scales.y.max, 72.5);
  assert.equal(chart.options.scales.y.ticks.stepSize, 0.5);
  assert.equal(chart.options.plugins.tooltip.callbacks.label({ dataIndex: 0 }), '72 кг · 1 декабря');
  assert.equal(chart.options.plugins.tooltip.callbacks.label({ dataIndex: 1 }), '');
  assert.equal(chart.updates, 1);
});

test('updateLineChart: нет данных, оси без границ', () => {
  const chart = fakeChart();
  updateLineChart(chart, { labels: ['Пн'], values: [null], yMin: null, yMax: null, step: 0.5 });
  assert.equal(chart.options.scales.y.min, undefined);
  assert.equal(chart.options.scales.y.max, undefined);
});
