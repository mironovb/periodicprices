/**
 * Strategic Materials Ledger — Sparkline Charts
 * Lightweight canvas-based price trend visualization.
 */
var SML_Charts = (function () {
  'use strict';

  var LINE_COLOR = '#4a8fc2';
  var FILL_COLOR = 'rgba(74, 143, 194, 0.08)';
  var GRID_COLOR = 'rgba(45, 45, 58, 0.6)';
  var TEXT_COLOR = '#6a6c7a';
  var DOT_COLOR = '#4a8fc2';

  function init() {
    var canvases = document.querySelectorAll('.sparkline-canvas');
    for (var i = 0; i < canvases.length; i++) {
      renderChart(canvases[i]);
    }
  }

  function renderChart(canvas) {
    var valuesStr = canvas.getAttribute('data-values');
    var datesStr = canvas.getAttribute('data-dates');

    if (!valuesStr) return;

    var values = valuesStr.split(',').map(function (v) { return parseFloat(v.trim()); });
    var dates = datesStr ? datesStr.split(',').map(function (d) { return d.trim(); }) : [];

    if (values.length === 0) return;

    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var rect = canvas.parentElement.getBoundingClientRect();
    var w = rect.width;
    var h = rect.height;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    var padLeft = 60;
    var padRight = 20;
    var padTop = 20;
    var padBottom = 30;
    var chartW = w - padLeft - padRight;
    var chartH = h - padTop - padBottom;

    var minVal = Math.min.apply(null, values);
    var maxVal = Math.max.apply(null, values);
    var range = maxVal - minVal || 1;

    // Add 10% padding to range
    minVal -= range * 0.1;
    maxVal += range * 0.1;
    range = maxVal - minVal;

    // Draw grid lines
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 0.5;
    var gridLines = 4;
    for (var g = 0; g <= gridLines; g++) {
      var gy = padTop + (chartH / gridLines) * g;
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(w - padRight, gy);
      ctx.stroke();

      // Y-axis labels
      var yVal = maxVal - (range / gridLines) * g;
      ctx.fillStyle = TEXT_COLOR;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('$' + yVal.toFixed(0), padLeft - 8, gy + 3);
    }

    // Plot line
    ctx.strokeStyle = LINE_COLOR;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();

    var points = [];
    for (var i = 0; i < values.length; i++) {
      var x = padLeft + (i / Math.max(values.length - 1, 1)) * chartW;
      var y = padTop + (1 - (values[i] - minVal) / range) * chartH;
      points.push({ x: x, y: y });

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Fill area under line
    ctx.fillStyle = FILL_COLOR;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var j = 1; j < points.length; j++) {
      ctx.lineTo(points[j].x, points[j].y);
    }
    ctx.lineTo(points[points.length - 1].x, padTop + chartH);
    ctx.lineTo(points[0].x, padTop + chartH);
    ctx.closePath();
    ctx.fill();

    // Draw dots
    for (var k = 0; k < points.length; k++) {
      ctx.fillStyle = DOT_COLOR;
      ctx.beginPath();
      ctx.arc(points[k].x, points[k].y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // X-axis date labels (show first and last)
    ctx.fillStyle = TEXT_COLOR;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    if (dates.length > 0) {
      ctx.fillText(dates[0], points[0].x, h - 5);
      if (dates.length > 1) {
        ctx.fillText(dates[dates.length - 1], points[points.length - 1].x, h - 5);
      }
    }
  }

  return { init: init };
})();
