/* ==========================================================
   Capítulo 3 · El sistema financiero argentino sin vueltas
   - Gráfico de inflación vs. rendimiento (Chart.js)
   - Calculadora de rendimiento diario (TNA)
   - Quiz autoevaluativo con corrección
   ========================================================== */

(function () {
  'use strict';

  /* ---------- Utilidades ---------- */

  // Formatea montos en pesos argentinos con separador de miles.
  const formatoPesos = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  });

  // Lee un input numérico y devuelve un valor seguro (nunca NaN ni negativo).
  function leerNumero(id, porDefecto) {
    const el = document.getElementById(id);
    const valor = parseFloat(el ? el.value : '');
    return Number.isFinite(valor) && valor >= 0 ? valor : porDefecto;
  }

  /* ---------- 1. Gráfico de inflación vs. rendimiento ---------- */

  const canvasInflacion = document.getElementById('grafico-inflacion');
  const resultadoInflacion = document.getElementById('cap-resultado');
  let graficoInflacion = null;

  // Calcula la serie mes a mes para el gráfico.
  // Efectivo: poder de compra = C / (1 + π)^n            (Fórmula 1)
  // Inversión: poder de compra = C × (1 + r)^n / (1 + π)^n
  function calcularSerieInflacion(capital, inflacionPct, rendimientoPct, meses) {
    const pi = inflacionPct / 100;
    const r = rendimientoPct / 100;
    const etiquetas = [];
    const efectivo = [];
    const inversion = [];

    for (let n = 0; n <= meses; n++) {
      etiquetas.push('Mes ' + n);
      efectivo.push(Math.round(capital / Math.pow(1 + pi, n)));
      inversion.push(Math.round((capital * Math.pow(1 + r, n)) / Math.pow(1 + pi, n)));
    }
    return { etiquetas, efectivo, inversion };
  }

  function actualizarInflacion() {
    if (!canvasInflacion || typeof Chart === 'undefined') return;

    const capital = leerNumero('cap-capital', 100000);
    const inflacion = leerNumero('cap-inflacion', 2);
    const rendimiento = leerNumero('cap-rendimiento', 0);
    const meses = Math.min(60, Math.max(1, Math.round(leerNumero('cap-meses', 12))));

    const serie = calcularSerieInflacion(capital, inflacion, rendimiento, meses);

    if (!graficoInflacion) {
      graficoInflacion = new Chart(canvasInflacion, {
        type: 'line',
        data: {
          labels: serie.etiquetas,
          datasets: [
            {
              label: 'Efectivo (poder de compra)',
              data: serie.efectivo,
              borderColor: '#c0392b',
              backgroundColor: 'rgba(192, 57, 43, 0.12)',
              fill: true,
              tension: 0.25,
              pointRadius: 2
            },
            {
              label: 'Inversión (poder de compra real)',
              data: serie.inversion,
              borderColor: '#0b6e4f',
              backgroundColor: 'rgba(11, 110, 79, 0.12)',
              fill: true,
              tension: 0.25,
              pointRadius: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'bottom', labels: { font: { size: 14 } } },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  return ctx.dataset.label + ': ' + formatoPesos.format(ctx.parsed.y);
                }
              }
            }
          },
          scales: {
            y: {
              ticks: {
                font: { size: 13 },
                callback: function (valor) {
                  return formatoPesos.format(valor);
                }
              }
            },
            x: { ticks: { font: { size: 12 }, maxTicksLimit: 8 } }
          }
        }
      });
    } else {
      graficoInflacion.data.labels = serie.etiquetas;
      graficoInflacion.data.datasets[0].data = serie.efectivo;
      graficoInflacion.data.datasets[1].data = serie.inversion;
      graficoInflacion.update();
    }

    if (resultadoInflacion) {
      const finEfectivo = serie.efectivo[serie.efectivo.length - 1];
      const finInversion = serie.inversion[serie.inversion.length - 1];
      const perdida = capital - finEfectivo;
      resultadoInflacion.innerHTML =
        'Después de <strong>' + meses + ' meses</strong>, tus ' +
        '<strong>' + formatoPesos.format(capital) + '</strong> en efectivo valen en poder de compra ' +
        '<strong>' + formatoPesos.format(finEfectivo) + '</strong> (perdés unos ' +
        '<strong>' + formatoPesos.format(perdida) + '</strong>). ' +
        'Con el rendimiento indicado, la inversión conserva un poder de compra de ' +
        '<strong>' + formatoPesos.format(finInversion) + '</strong>.';
    }
  }

  ['cap-capital', 'cap-inflacion', 'cap-rendimiento', 'cap-meses'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', actualizarInflacion);
  });

  actualizarInflacion();

  /* ---------- 1.b Gráficos del bloque 3.3 (plazo fijo vs. compuesto) ---------- */

  // Gráfico TNA vs. TEA (capitalización mensual, n = 12)
  const canvasTnaTea = document.getElementById('grafico-tna-tea');
  if (canvasTnaTea && typeof Chart !== 'undefined') {
    new Chart(canvasTnaTea, {
      type: 'bar',
      data: {
        labels: ['TNA 30%', 'TNA 40%', 'TNA 50%', 'TNA 60%'],
        datasets: [
          {
            label: 'TNA anunciada (%)',
            data: [30, 40, 50, 60],
            backgroundColor: '#c9c9c9'
          },
          {
            label: 'TEA real con capitalización mensual (%)',
            data: [34.49, 48.21, 63.2, 79.59],
            backgroundColor: '#0b6e4f'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 14 } } },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + ': ' +
                  ctx.parsed.y.toFixed(2).replace('.', ',') + '%';
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { callback: function (v) { return v + '%'; } }
          }
        }
      }
    });
  }

  // Gráfico interés simple vs. interés compuesto a 10 años
  const canvasSimple = document.getElementById('grafico-simple-compuesto');
  if (canvasSimple && typeof Chart !== 'undefined') {
    const capital = 100000;
    const tasa = 0.4;
    const etiquetas = [];
    const simple = [];
    const compuesto = [];

    for (let anio = 0; anio <= 10; anio++) {
      etiquetas.push('Año ' + anio);
      simple.push(Math.round(capital + capital * tasa * anio));
      compuesto.push(Math.round(capital * Math.pow(1 + tasa, anio)));
    }

    new Chart(canvasSimple, {
      type: 'line',
      data: {
        labels: etiquetas,
        datasets: [
          {
            label: 'Interés simple (sin reinvertir)',
            data: simple,
            borderColor: '#f4a261',
            backgroundColor: 'rgba(244, 162, 97, 0.12)',
            tension: 0.2,
            pointRadius: 2,
            fill: false
          },
          {
            label: 'Interés compuesto (TEA 40%)',
            data: compuesto,
            borderColor: '#0b6e4f',
            backgroundColor: 'rgba(11, 110, 79, 0.12)',
            tension: 0.2,
            pointRadius: 2,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 14 } } },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + ': ' +
                  formatoPesos.format(ctx.parsed.y);
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function (v) { return formatoPesos.format(v); }
            }
          }
        }
      }
    });
  }

  // Gráfico comparación a 12 meses con línea de break-even
  const canvasComparacion = document.getElementById('grafico-comparacion');
  if (canvasComparacion && typeof Chart !== 'undefined') {
    new Chart(canvasComparacion, {
      data: {
        labels: [
          'Plazo fijo TNA 40% (renovado)',
          'Alternativa TEA 40%',
          'Alternativa TEA 45%',
          'Alternativa TEA 50%'
        ],
        datasets: [
          {
            type: 'bar',
            label: 'Monto final con $100.000 a 12 meses',
            data: [148213, 140000, 145000, 150000],
            backgroundColor: ['#0b6e4f', '#c9c9c9', '#1d4e89', '#f4a261']
          },
          {
            type: 'line',
            label: 'Break-even: TEA ~48,2% ($148.213)',
            data: [148213, 148213, 148213, 148213],
            borderColor: '#c0392b',
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            fill: false,
            tension: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 13 } } },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + ': ' +
                  formatoPesos.format(ctx.parsed.y);
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 130000,
            ticks: {
              callback: function (v) { return formatoPesos.format(v); }
            }
          }
        }
      }
    });
  }

  /* ---------- 2. Calculadora de rendimiento diario ---------- */

  const btnRendimiento = document.getElementById('btn-rendimiento');
  const resultadoRendimiento = document.getElementById('rend-resultado');

  // Fórmula 4: Ganancia = Monto × [(1 + TNA ÷ 365)^d − 1]
  function calcularRendimientoDiario(monto, tnaPct, dias) {
    const tna = tnaPct / 100;
    const factor = Math.pow(1 + tna / 365, dias) - 1;
    const ganancia = monto * factor;
    return {
      ganancia: ganancia,
      total: monto + ganancia,
      porcentaje: factor * 100
    };
  }

  function mostrarRendimiento() {
    if (!resultadoRendimiento) return;
    const monto = leerNumero('rend-monto', 0);
    const tna = leerNumero('rend-tna', 0);
    const dias = Math.min(365, Math.max(1, Math.round(leerNumero('rend-dias', 1))));

    const r = calcularRendimientoDiario(monto, tna, dias);
    resultadoRendimiento.innerHTML =
      'En <strong>' + dias + ' días</strong> con TNA del <strong>' + tna.toLocaleString('es-AR') + '%</strong> ' +
      'ganás aproximadamente <strong>' + formatoPesos.format(Math.round(r.ganancia)) + '</strong> ' +
      '(' + r.porcentaje.toFixed(2).replace('.', ',') + '% sobre ' + formatoPesos.format(monto) + '). ' +
      'Total estimado: <strong>' + formatoPesos.format(Math.round(r.total)) + '</strong>. ' +
      '<em>Cálculo ilustrativo: el rendimiento real varía y puede tener comisiones.</em>';
  }

  if (btnRendimiento) btnRendimiento.addEventListener('click', mostrarRendimiento);
  mostrarRendimiento();

  /* ---------- 2.b Convertidor TNA → TEA ---------- */

  const btnTea = document.getElementById('btn-tea');
  const resTea = document.getElementById('res-tea');

  function calcularTea() {
    if (!resTea) return;
    const tna = leerNumero('tea-tna', 0);
    const n = Math.max(1, Math.round(leerNumero('tea-n', 12)));

    if (tna <= 0) {
      resTea.innerHTML = 'Ingresá una TNA mayor a cero.';
      return;
    }

    const tea = (Math.pow(1 + tna / 100 / n, n) - 1) * 100;

    resTea.innerHTML =
      'Una TNA del <strong>' + tna.toLocaleString('es-AR') +
      '%</strong> con <strong>' + n +
      '</strong> capitalizaciones por año equivale a una TEA de aproximadamente <strong>' +
      tea.toFixed(2).replace('.', ',') + '%</strong>. ' +
      'Esa es la tasa que tenés que usar para comparar con otras inversiones.';
  }

  if (btnTea) btnTea.addEventListener('click', calcularTea);

  /* ---------- 2.c Comparador plazo fijo vs. alternativa ---------- */

  const btnComparar = document.getElementById('btn-comparar');
  const resComparar = document.getElementById('res-comparar');

  function compararPlazoFijo() {
    if (!resComparar) return;
    const capital = leerNumero('comp-capital', 0);
    const tna = leerNumero('comp-tna', 0);
    const tea = leerNumero('comp-tea', 0);
    const meses = Math.max(1, Math.round(leerNumero('comp-meses', 12)));

    if (capital <= 0 || tna <= 0 || tea <= 0) {
      resComparar.innerHTML =
        'Completá el capital, la TNA del plazo fijo y la TEA de la alternativa.';
      return;
    }

    const tem = tna / 100 / 12;
    const vfPlazoFijo = capital * Math.pow(1 + tem, meses);
    const vfAlternativa = capital * Math.pow(1 + tea / 100, meses / 12);
    const diferencia = vfAlternativa - vfPlazoFijo;
    const teaEquivalente = (Math.pow(1 + tna / 100 / 12, 12) - 1) * 100;

    let texto = '';
    texto +=
      'Con <strong>' + formatoPesos.format(capital) + '</strong> a <strong>' +
      meses + ' meses</strong>: ';
    texto +=
      'el plazo fijo (TNA ' + tna.toLocaleString('es-AR') +
      '%, renovado cada mes) te daría aproximadamente <strong>' +
      formatoPesos.format(Math.round(vfPlazoFijo)) +
      '</strong> (equivale a una TEA de ' +
      teaEquivalente.toFixed(2).replace('.', ',') + '%). ';
    texto +=
      'La alternativa con TEA ' + tea.toLocaleString('es-AR') +
      '% te daría aproximadamente <strong>' +
      formatoPesos.format(Math.round(vfAlternativa)) + '</strong>. ';

    if (diferencia > 0) {
      texto += '👉 Conviene la alternativa: ganarías ' +
        formatoPesos.format(Math.round(diferencia)) + ' más.';
    } else if (diferencia < 0) {
      texto += '👉 Conviene el plazo fijo: ganarías ' +
        formatoPesos.format(Math.round(Math.abs(diferencia))) + ' más.';
    } else {
      texto += '👉 Ambas opciones dan prácticamente lo mismo.';
    }

    resComparar.innerHTML = texto;
  }

  if (btnComparar) btnComparar.addEventListener('click', compararPlazoFijo);

  /* ---------- 3. Quiz autoevaluativo ---------- */

  // Cada pregunta tiene una única respuesta correcta (índice de opciones).
  const preguntas = [
    {
      enunciado: '1. ¿Qué código identifica a una cuenta de billetera virtual como Mercado Pago o Ualá?',
      opciones: ['CBU', 'CVU', 'CUIT', 'CAE'],
      correcta: 1,
      explicacion: 'El CVU (Clave Virtual Uniforme) identifica una cuenta de billetera. El CBU corresponde a una cuenta bancaria. Ambos tienen 22 dígitos, por eso conviene revisar siempre el nombre del titular.'
    },
    {
      enunciado: '2. Si tenés 16 años, ¿qué suele requerirse para abrir una caja de ahorro en un banco?',
      opciones: [
        'Nada: a partir de los 16 podés abrirla solo/a sin condiciones',
        'La autorización de tu representante legal',
        'Tener un sueldo registrado en blanco',
        'Un préstamo previo'
      ],
      correcta: 1,
      explicacion: 'Entre 16 y 17 años, muchas entidades exigen la autorización de los padres o tutores. Las condiciones exactas dependen de cada banco y de la normativa vigente.'
    },
    {
      enunciado: '3. Con una inflación del 2% mensual, ¿cuánto poder de compra tendrían $100.000 guardados en efectivo después de 12 meses?',
      opciones: ['$102.000', '$88.000', '$78.849', '$120.000'],
      correcta: 2,
      explicacion: 'Aplicando la Fórmula 1: 100.000 ÷ (1,02)¹² ≈ 100.000 ÷ 1,2682 ≈ $78.849. El saldo nominal sigue siendo $100.000, pero compra menos.'
    },
    {
      enunciado: '4. Un instrumento rinde 40% anual y la inflación anual es 30%. ¿Cuál es, aproximadamente, la tasa real?',
      opciones: ['+10% real', '+7,7% real', '−3,4% real', '+40% real'],
      correcta: 1,
      explicacion: 'Con la Fórmula 2: (1,40 ÷ 1,30) − 1 ≈ 0,0769, es decir, +7,7% real. Restar simplemente 40% − 30% = 10% da una aproximación menos precisa.'
    },
    {
      enunciado: '5. Si el monto de tu cuenta llega a $300.000 con un rendimiento de 2,5% mensual, ¿cuánto ganás en un mes aproximadamente?',
      opciones: ['$2.500', '$7.500', '$750', '$30.000'],
      correcta: 1,
      explicacion: 'Un 2,5% de $300.000 equivale a $7.500. Es el cálculo simple de porcentaje; con interés compuesto, el mes siguiente la base sería mayor.'
    },
    {
      enunciado: '6. ¿Qué significa que un FCI de liquidez diaria tenga un rendimiento "variable"?',
      opciones: [
        'Que el banco lo puede cambiar por capricho sin avisar',
        'Que el rendimiento no está garantizado y cambia con el mercado',
        'Que solo se cobra una vez al año',
        'Que el fondo siempre rinde más que la inflación'
      ],
      correcta: 1,
      explicacion: 'Un FCI no ofrece un rendimiento garantizado: se publica como TNA o TEA y varía. Por eso es importante revisarlo y no confundirlo con un depósito con garantía.'
    },
    {
      enunciado: '7. Alguien por WhatsApp te pide tu clave de la billetera "para validar tu cuenta" y prometer un rendimiento diario alto. ¿Qué debés hacer?',
      opciones: [
        'Compartir la clave para no perder la oportunidad',
        'Transferir un monto de prueba a su cuenta personal',
        'No compartir nada, cortar el contacto y denunciar si corresponde',
        'Pedirle que te mande el DNI con la selfie'
      ],
      correcta: 2,
      explicacion: 'Nunca compartas claves ni códigos. Pedir la clave o transferir a una cuenta personal son señales claras de estafa. Las entidades reguladas no piden esos datos por mensajes.'
    },
    {
      enunciado: '8. Usando la Fórmula 3 (M = C × (1 + i)ⁿ), ¿cuánto dará $100.000 al 2,5% mensual durante 12 meses?',
      opciones: ['$130.000', '$134.489', '$125.000', '$150.000'],
      correcta: 1,
      explicacion: 'Con C = 100.000, i = 0,025 y n = 12: 1,025¹² ≈ 1,34489, así que M ≈ $134.489. Es el efecto del interés compuesto: cada mes se gana sobre lo ya ganado.'
    },
    {
      enunciado: '9. ¿Cuál es la mejor fuente oficial para verificar si un fondo común de inversión o una entidad está autorizada?',
      opciones: [
        'Un grupo de Telegram con muchos miembros',
        'Un video de redes sociales con testimonios',
        'La Comisión Nacional de Valores (CNV)',
        'El primer resultado patrocinado de un buscador'
      ],
      correcta: 2,
      explicacion: 'La CNV regula el mercado de capitales y los fondos comunes de inversión. Verificar allí es el primer paso antes de depositar dinero.'
    },
    {
      enunciado: '10. ¿Qué significa TNA?',
      opciones: [
        'Tasa Nominal Anual, que no incluye el efecto de la capitalización',
        'Tasa Efectiva Anual, que ya incluye la capitalización',
        'Tasa de interés compuesto mensual',
        'Total de Nuevos Aportes'
      ],
      correcta: 0,
      explicacion: 'La TNA es la tasa nominal que se anuncia. No incluye el efecto de la capitalización; para comparar de forma justa hay que pasarla a TEA.'
    },
    {
      enunciado: '11. Si invertís $100.000 en un plazo fijo a 30 días con TNA 40% y renovás todos los meses durante un año, ¿qué pasa?',
      opciones: [
        'Ganás exactamente $40.000 en el año',
        'Ganás más de $40.000 gracias a la capitalización mensual',
        'Ganás menos de $40.000 porque el plazo fijo descuenta inflación',
        'El banco te devuelve el capital sin intereses'
      ],
      correcta: 1,
      explicacion: 'Al renovar mes a mes, los intereses generan nuevos intereses. La TNA 40% equivale a una TEA de ~48,2%, así que ganás más de $40.000.'
    },
    {
      enunciado: '12. ¿Cuál es la fórmula correcta para convertir una TNA en TEA?',
      opciones: [
        'TEA = TNA ÷ 12',
        'TEA = TNA × 12',
        'TEA = (1 + TNA ÷ n)ⁿ − 1',
        'TEA = TNA − inflación'
      ],
      correcta: 2,
      explicacion: 'La TEA se obtiene capitalizando: TEA = (1 + TNA ÷ n)ⁿ − 1, donde n son las capitalizaciones por año (12 si es mensual).'
    },
    {
      enunciado: '13. Un plazo fijo renovado con TNA 40% equivale a una TEA de ~48,2%. Si una alternativa ofrece TEA 45%, ¿cuál conviene?',
      opciones: [
        'La alternativa, porque 45% > 40%',
        'El plazo fijo renovado, porque su TEA (~48,2%) es mayor que 45%',
        'Son iguales',
        'No se puede saber nunca'
      ],
      correcta: 1,
      explicacion: 'Hay que comparar TEA contra TEA. La TEA del plazo fijo renovado (~48,2%) supera a la TEA 45% de la alternativa, así que conviene el plazo fijo.'
    }
  ];

  const contenedorQuiz = document.getElementById('quiz-contenedor');
  const puntajeEl = document.getElementById('quiz-puntaje');
  const btnVerificar = document.getElementById('quiz-verificar');
  const btnReiniciar = document.getElementById('quiz-reiniciar');

  // Construye el HTML del quiz de forma segura (sin innerHTML con datos no confiables).
  function construirQuiz() {
    if (!contenedorQuiz) return;
    contenedorQuiz.innerHTML = '';

    preguntas.forEach(function (p, i) {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'quiz-pregunta';
      fieldset.id = 'pregunta-' + i;

      const legend = document.createElement('legend');
      legend.textContent = p.enunciado;
      fieldset.appendChild(legend);

      p.opciones.forEach(function (texto, j) {
        const label = document.createElement('label');
        label.className = 'quiz-opcion';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q' + i;
        input.value = String(j);

        const span = document.createElement('span');
        span.textContent = texto;

        label.appendChild(input);
        label.appendChild(span);
        fieldset.appendChild(label);
      });

      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback';
      feedback.setAttribute('aria-live', 'polite');
      feedback.id = 'feedback-' + i;
      fieldset.appendChild(feedback);

      contenedorQuiz.appendChild(fieldset);
    });
  }

  // Corrige y muestra retroalimentación por pregunta.
  function verificarQuiz() {
    let aciertos = 0;
    let sinResponder = 0;

    preguntas.forEach(function (p, i) {
      const fieldset = document.getElementById('pregunta-' + i);
      const feedback = document.getElementById('feedback-' + i);
      const marcada = fieldset.querySelector('input[type="radio"]:checked');

      fieldset.querySelectorAll('.quiz-opcion').forEach(function (op) {
        op.classList.remove('correcta', 'incorrecta');
      });

      if (!marcada) {
        sinResponder++;
        feedback.className = 'quiz-feedback mal';
        feedback.textContent = 'Todavía no elegiste una respuesta.';
        return;
      }

      const elegida = parseInt(marcada.value, 10);
      const opciones = fieldset.querySelectorAll('.quiz-opcion');
      opciones[p.correcta].classList.add('correcta');

      if (elegida === p.correcta) {
        aciertos++;
        feedback.className = 'quiz-feedback ok';
        feedback.textContent = '✅ ¡Correcto! ' + p.explicacion;
      } else {
        opciones[elegida].classList.add('incorrecta');
        feedback.className = 'quiz-feedback mal';
        feedback.textContent = '❌ Respuesta incorrecta. ' + p.explicacion;
      }
    });

    let mensaje = 'Puntaje: ' + aciertos + ' de ' + preguntas.length + ' correctas.';
    if (sinResponder > 0) {
      mensaje += ' (Faltan ' + sinResponder + ' por responder.)';
    } else if (aciertos === preguntas.length) {
      mensaje += ' ¡Excelente! Dominás el capítulo.';
    } else if (aciertos >= preguntas.length * 0.7) {
      mensaje += ' Muy bien. Repasá las explicaciones de las que fallaste.';
    } else {
      mensaje += ' Releé las secciones 3.1 a 3.5 y volvé a intentarlo.';
    }
    if (puntajeEl) puntajeEl.textContent = mensaje;
  }

  function reiniciarQuiz() {
    construirQuiz();
    if (puntajeEl) puntajeEl.textContent = '';
  }

  if (btnVerificar) btnVerificar.addEventListener('click', verificarQuiz);
  if (btnReiniciar) btnReiniciar.addEventListener('click', reiniciarQuiz);
  construirQuiz();
})();
