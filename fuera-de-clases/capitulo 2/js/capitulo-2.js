/* ==========================================================================
   Capítulo 2 · El mapa de tu plata
   - Calculadora de gasto hormiga (Fórmulas 2 y 3)
   - Calculadora de presupuesto 50/30/20 (Fórmula 4)
   - Gráficos con Chart.js
   - Autoevaluación con corrección y retroalimentación
   - Checklist del reto (se guarda en el navegador, sin datos personales)
   ========================================================================== */

(function () {
  'use strict';

  // ---------- Utilidades ----------
  const formatoPesos = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  });

  const formatoNumero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

  const hayChart = typeof window.Chart !== 'undefined';

  function numeroSeguro(valor, minimo) {
    const n = Number(valor);
    if (!Number.isFinite(n) || n < minimo) return null;
    return n;
  }

  // ---------- Fórmula 2 y 3: calculadora de gasto hormiga ----------
  // Costo anual = monto por vez × veces al año
  // VF = A × [((1 + r)^n − 1) / r]   (si r = 0, VF = A × n)
  function calcularGastoHormiga(monto, vecesAnio, anios, tasaAnualPorcentaje) {
    const costoAnual = monto * vecesAnio;
    const aportadoTotal = costoAnual * anios;
    const r = tasaAnualPorcentaje / 100;
    const valorFuturo = r === 0
      ? aportadoTotal
      : costoAnual * ((Math.pow(1 + r, anios) - 1) / r);
    return { costoAnual, aportadoTotal, valorFuturo };
  }

  const formHormiga = document.getElementById('form-hormiga');
  const resHormiga = document.getElementById('hormiga-resultado');

  function mostrarHormiga(evento) {
    if (evento) evento.preventDefault();
    const monto = numeroSeguro(document.getElementById('hormiga-monto').value, 0);
    const veces = Number(document.getElementById('hormiga-frecuencia').value);
    const anios = numeroSeguro(document.getElementById('hormiga-anios').value, 1);
    const tasa = numeroSeguro(document.getElementById('hormiga-tasa').value, 0);

    if (monto === null || anios === null || tasa === null) {
      resHormiga.innerHTML = '<p>Revisá los valores: el monto no puede ser negativo y los años deben ser al menos 1.</p>';
      return;
    }

    const r = calcularGastoHormiga(monto, veces, Math.round(anios), tasa);
    const diferencia = r.valorFuturo - r.aportadoTotal;

    resHormiga.innerHTML =
      '<p>Gastás <strong>' + formatoPesos.format(r.costoAnual) + '</strong> por año en este hábito.</p>' +
      '<p>En ' + Math.round(anios) + ' años gastarías <strong>' + formatoPesos.format(r.aportadoTotal) + '</strong> en total.</p>' +
      '<span class="grande">' + formatoPesos.format(r.valorFuturo) + '</span>' +
      '<p>Si esa misma plata la hubieras ahorrado con un rendimiento anual de ' + formatoNumero.format(tasa) +
      '%, tendrías ese monto. La diferencia por el interés compuesto es de <strong>' + formatoPesos.format(diferencia) + '</strong>.</p>' +
      '<p class="pie">Cifras ilustrativas: el rendimiento real puede ser mayor o menor y no está garantizado.</p>';
  }

  if (formHormiga) {
    formHormiga.addEventListener('submit', mostrarHormiga);
    mostrarHormiga(null);
  }

  // ---------- Gráfico: costo anual de hábitos ----------
  const canvasHabitos = document.getElementById('grafico-habitos');
  if (canvasHabitos && hayChart) {
    new window.Chart(canvasHabitos, {
      type: 'bar',
      data: {
        labels: ['Café diario (días hábiles)', 'Kiosco (2 por día hábil)', 'Delivery (1 por semana)', '4 suscripciones sin uso'],
        datasets: [{
          label: 'Costo anual ($)',
          data: [924000, 792000, 780000, 480000],
          backgroundColor: ['#0f766e', '#14b8a6', '#f59e0b', '#dc2626'],
          borderRadius: 8
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) { return ' ' + formatoPesos.format(ctx.parsed.x); }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              callback: function (valor) { return formatoPesos.format(valor); },
              font: { size: 12 }
            }
          },
          y: { ticks: { font: { size: 13 } } }
        }
      }
    });
  }

  // ---------- Fórmula 4: presupuesto 50/30/20 ----------
  const PERFILES = {
    estandar: { nombre: 'Estándar 50/30/20', necesidades: 50, deseos: 30, ahorro: 20 },
    alquiler: { nombre: 'Alquilando o estudiando', necesidades: 60, deseos: 20, ahorro: 20 },
    colchon: { nombre: 'Arrancando con colchón', necesidades: 50, deseos: 25, ahorro: 25 },
    deudas: { nombre: 'Pagando deudas caras', necesidades: 60, deseos: 10, ahorro: 30 }
  };

  const formPresupuesto = document.getElementById('form-presupuesto');
  const resPresupuesto = document.getElementById('presupuesto-resultado');
  let graficoPresupuesto = null;

  function mostrarPresupuesto(evento) {
    if (evento) evento.preventDefault();
    const ingreso = numeroSeguro(document.getElementById('presupuesto-ingreso').value, 0);
    const perfil = PERFILES[document.getElementById('presupuesto-perfil').value] || PERFILES.estandar;

    if (ingreso === null) {
      resPresupuesto.innerHTML = '<p>Ingresá un ingreso neto válido (mayor o igual a 0).</p>';
      return;
    }

    const montos = {
      necesidades: ingreso * perfil.necesidades / 100,
      deseos: ingreso * perfil.deseos / 100,
      ahorro: ingreso * perfil.ahorro / 100
    };

    resPresupuesto.innerHTML =
      '<p>Perfil: <strong>' + perfil.nombre + '</strong></p>' +
      '<ul>' +
      '<li>Necesidades (' + perfil.necesidades + '%): <strong>' + formatoPesos.format(montos.necesidades) + '</strong></li>' +
      '<li>Deseos (' + perfil.deseos + '%): <strong>' + formatoPesos.format(montos.deseos) + '</strong></li>' +
      '<li>Ahorro y deudas (' + perfil.ahorro + '%): <strong>' + formatoPesos.format(montos.ahorro) + '</strong></li>' +
      '</ul>' +
      '<p class="pie">Recordá: el ahorro se transfiere el día que cobrás (pagarte primero).</p>';

    const canvas = document.getElementById('grafico-presupuesto');
    if (canvas && hayChart) {
      const datos = [montos.necesidades, montos.deseos, montos.ahorro];
      if (graficoPresupuesto) {
        graficoPresupuesto.data.datasets[0].data = datos;
        graficoPresupuesto.update();
      } else {
        graficoPresupuesto = new window.Chart(canvas, {
          type: 'doughnut',
          data: {
            labels: ['Necesidades', 'Deseos', 'Ahorro y deudas'],
            datasets: [{
              data: datos,
              backgroundColor: ['#0f766e', '#f59e0b', '#2563eb'],
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { font: { size: 13 } } },
              tooltip: {
                callbacks: {
                  label: function (ctx) { return ' ' + ctx.label + ': ' + formatoPesos.format(ctx.parsed); }
                }
              }
            }
          }
        });
      }
    }
  }

  if (formPresupuesto) {
    formPresupuesto.addEventListener('submit', mostrarPresupuesto);
    mostrarPresupuesto(null);
  }

  // ---------- Autoevaluación ----------
  // Cada pregunta indica la respuesta correcta (índice), la explicación y la sección a repasar.
  const PREGUNTAS = [
    {
      enunciado: '1. Tu ingreso neto es $800.000 y decidís pagarte primero con un 10%. ¿Cuánto transferís al ahorro?',
      opciones: ['$8.000', '$80.000', '$100.000', '$800'],
      correcta: 1,
      explicacion: 'Ahorro = Ingreso neto × % de ahorro = $800.000 × 0,10 = $80.000. Lo clave es que se transfiera el día que cobrás.',
      repaso: '2.1 · Pagarte primero'
    },
    {
      enunciado: '2. Tomás un café de $2.000 todos los días (365 días al año). ¿Cuánto gastás en un año?',
      opciones: ['$24.000', '$73.000', '$730.000', '$7.300.000'],
      correcta: 2,
      explicacion: 'Costo anual = Monto por vez × veces al año = $2.000 × 365 = $730.000. Por eso los gastos chiquitos diarios pesan tanto.',
      repaso: '2.2 · Gastos hormiga (Fórmula 2)'
    },
    {
      enunciado: '3. Pagás una suscripción de $12.000 por mes que ya no usás. ¿Cuánto cuesta en un año?',
      opciones: ['$12.000', '$120.000', '$144.000', '$1.440.000'],
      correcta: 2,
      explicacion: 'Costo anual de una suscripción = Precio mensual × 12 = $12.000 × 12 = $144.000.',
      repaso: '2.2 · Suscripciones fantasma'
    },
    {
      enunciado: '4. Con un ingreso neto de $1.000.000 y la regla estándar 50/30/20, ¿cuánto corresponde a deseos?',
      opciones: ['$500.000', '$300.000', '$200.000', '$100.000'],
      correcta: 1,
      explicacion: 'Deseos = $1.000.000 × 30% = $300.000. Necesidades serían $500.000 y ahorro y deudas $200.000.',
      repaso: '2.3 · Regla 50/30/20 (Fórmula 4)'
    },
    {
      enunciado: '5. Tu billetera rinde 25% anual y la inflación es de 30% anual. ¿Qué pasa con tu poder de compra?',
      opciones: [
        'Aumenta, porque ganás intereses',
        'Disminuye, porque el rendimiento es menor que la inflación',
        'No cambia, porque el dinero está guardado',
        'Se duplica, porque el rendimiento es positivo'
      ],
      correcta: 1,
      explicacion: 'Aunque el saldo en pesos suba, si sube menos que la inflación podés comprar menos cosas. Por eso hay que comparar siempre el rendimiento con la inflación.',
      repaso: '2.2 y 2.3 · Alerta de inflación'
    },
    {
      enunciado: '6. Un gasto de $100.000 mensual sube con una inflación de 3% mensual. ¿Cuánto costará dentro de 12 meses (aproximadamente)?',
      opciones: ['$103.000', '$136.000', '$142.576', '$150.000'],
      correcta: 2,
      explicacion: 'Monto futuro = $100.000 × (1,03)^12 = $100.000 × 1,4258 ≈ $142.576. Un 3% mensual acumula más de 42% en un año.',
      repaso: '2.3 · Inflación (Fórmula 5)'
    },
    {
      enunciado: '7. ¿Cuál es el orden recomendado para manejar tu sueldo según este capítulo?',
      opciones: [
        'Pagar todos los gastos y ahorrar lo que sobre a fin de mes',
        'Ahorrar primero (pagarte primero) y gastar el resto',
        'Ahorrar solo cuando cobrás el aguinaldo',
        'Esperar a tener un ingreso alto para empezar a ahorrar'
      ],
      correcta: 1,
      explicacion: 'Pagarte primero convierte el ahorro en un hábito. El "si sobra" casi nunca sobra, porque los gastos se estiran para ocupar todo el dinero.',
      repaso: '2.1 · Pagarte primero'
    }
  ];

  const contenedorPreguntas = document.getElementById('quiz-preguntas');
  const btnCorregir = document.getElementById('btn-corregir');
  const btnReintentar = document.getElementById('btn-reintentar');
  const divResultado = document.getElementById('quiz-resultado');

  function construirQuiz() {
    if (!contenedorPreguntas) return;
    contenedorPreguntas.innerHTML = '';

    PREGUNTAS.forEach(function (pregunta, indice) {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'pregunta';
      fieldset.id = 'pregunta-' + indice;

      const legend = document.createElement('legend');
      legend.textContent = pregunta.enunciado;
      fieldset.appendChild(legend);

      pregunta.opciones.forEach(function (texto, j) {
        const label = document.createElement('label');
        label.className = 'opcion';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q' + indice;
        input.value = String(j);

        const span = document.createElement('span');
        span.textContent = texto;

        label.appendChild(input);
        label.appendChild(span);
        fieldset.appendChild(label);
      });

      const feedback = document.createElement('div');
      feedback.className = 'retroalimentacion';
      feedback.setAttribute('aria-live', 'polite');
      feedback.id = 'retro-' + indice;
      fieldset.appendChild(feedback);

      contenedorPreguntas.appendChild(fieldset);
    });
  }

  function corregirQuiz() {
    let aciertos = 0;
    const pendientes = [];

    PREGUNTAS.forEach(function (pregunta, indice) {
      const fieldset = document.getElementById('pregunta-' + indice);
      const feedback = document.getElementById('retro-' + indice);
      const labels = fieldset.querySelectorAll('.opcion');
      const seleccionada = fieldset.querySelector('input[name="q' + indice + '"]:checked');

      labels.forEach(function (lbl, j) {
        lbl.classList.remove('correcta', 'incorrecta');
        if (j === pregunta.correcta) lbl.classList.add('correcta');
        if (seleccionada && Number(seleccionada.value) === j && j !== pregunta.correcta) {
          lbl.classList.add('incorrecta');
        }
        const input = lbl.querySelector('input');
        input.disabled = true;
      });

      feedback.classList.add('visible');
      feedback.classList.remove('ok', 'mal');

      if (!seleccionada) {
        pendientes.push(indice + 1);
        feedback.classList.add('mal');
        feedback.textContent = 'No respondiste esta pregunta. Respuesta correcta: ' +
          pregunta.opciones[pregunta.correcta] + '. ' + pregunta.explicacion +
          ' Repasá: sección ' + pregunta.repaso + '.';
      } else if (Number(seleccionada.value) === pregunta.correcta) {
        aciertos++;
        feedback.classList.add('ok');
        feedback.textContent = '✅ ¡Correcto! ' + pregunta.explicacion;
      } else {
        feedback.classList.add('mal');
        feedback.textContent = '❌ Respuesta correcta: ' + pregunta.opciones[pregunta.correcta] + '. ' +
          pregunta.explicacion + ' Repasá: sección ' + pregunta.repaso + '.';
      }
    });

    const total = PREGUNTAS.length;
    let mensaje;
    if (aciertos === total) {
      mensaje = '¡Excelente! Dominás el mapa de tu plata. Podés pasar al Capítulo 3.';
    } else if (aciertos >= Math.ceil(total * 0.7)) {
      mensaje = 'Muy bien. Repasá las secciones de las preguntas que fallaste y volvé a intentarlo.';
    } else {
      mensaje = 'Vale la pena repasar el capítulo con calma. Releé las fórmulas y probá las calculadoras.';
    }

    divResultado.hidden = false;
    divResultado.innerHTML =
      '<p>Tu puntaje</p>' +
      '<p class="puntaje">' + aciertos + ' / ' + total + '</p>' +
      '<p>' + mensaje + '</p>' +
      (pendientes.length ? '<p class="pie">Sin responder: preguntas ' + pendientes.join(', ') + '.</p>' : '');

    btnCorregir.disabled = true;
    btnReintentar.hidden = false;
    divResultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function reiniciarQuiz() {
    construirQuiz();
    divResultado.hidden = true;
    divResultado.innerHTML = '';
    btnCorregir.disabled = false;
    btnReintentar.hidden = true;
  }

  if (contenedorPreguntas) {
    construirQuiz();
    btnCorregir.addEventListener('click', corregirQuiz);
    btnReintentar.addEventListener('click', reiniciarQuiz);
  }

  // ---------- Checklist del reto (preferencia local, sin datos personales) ----------
  const CLAVE_RETO = 'manual-cap2-reto';

  function leerReto() {
    try {
      return JSON.parse(window.localStorage.getItem(CLAVE_RETO)) || {};
    } catch (error) {
      return {};
    }
  }

  function guardarReto(estado) {
    try {
      window.localStorage.setItem(CLAVE_RETO, JSON.stringify(estado));
    } catch (error) {
      // Si el navegador bloquea el almacenamiento, el checklist funciona igual sin guardar.
    }
  }

  const estadoReto = leerReto();
  document.querySelectorAll('.checklist input[type="checkbox"]').forEach(function (cb) {
    cb.checked = Boolean(estadoReto[cb.id]);
    cb.addEventListener('change', function () {
      estadoReto[cb.id] = cb.checked;
      guardarReto(estadoReto);
    });
  });
})();
