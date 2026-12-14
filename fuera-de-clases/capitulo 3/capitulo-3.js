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
      mensaje += ' Releé las secciones 3.1 a 3.3 y volvé a intentarlo.';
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
