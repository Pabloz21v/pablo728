/* =========================================================
   Motor genérico de quiz de opción múltiple (autoevaluativo)
   Se usa en todos los capítulos. Busca cada bloque .quiz
   y activa sus preguntas .quiz-question con botones .quiz-opcion
   ========================================================= */

(function () {
  function initQuiz(quizEl) {
    const preguntas = quizEl.querySelectorAll('.quiz-question');
    const scoreEl = quizEl.querySelector('.quiz-score');
    const estado = new Map(); // pregunta -> 'correcta' | 'incorrecta'

    function actualizarScore() {
      if (!scoreEl) return;
      const total = preguntas.length;
      const respondidas = estado.size;
      const correctas = [...estado.values()].filter((v) => v === 'correcta').length;
      if (respondidas === 0) {
        scoreEl.textContent = '';
        return;
      }
      if (respondidas < total) {
        scoreEl.textContent = `Llevás ${correctas} de ${respondidas} respondidas correctas (faltan ${total - respondidas}).`;
      } else {
        let mensaje = `🎯 Resultado final: ${correctas} / ${total} correctas.`;
        if (correctas === total) {
          mensaje += ' ¡Excelente, dominás el capítulo!';
        } else if (correctas >= total * 0.6) {
          mensaje += ' Bien, pero repasá las que fallaste.';
        } else {
          mensaje += ' Te conviene releer el capítulo antes de seguir.';
        }
        scoreEl.textContent = mensaje;
      }
    }

    preguntas.forEach((pregunta) => {
      const botones = pregunta.querySelectorAll('.quiz-opcion');
      const feedback = pregunta.querySelector('.quiz-feedback');
      const reintentar = pregunta.querySelector('.quiz-reintentar');

      function resolver(boton) {
        const esCorrecta = boton.dataset.correct === 'true';
        botones.forEach((b) => {
          b.disabled = true;
          if (b.dataset.correct === 'true') b.classList.add('correcta');
        });
        if (!esCorrecta) boton.classList.add('incorrecta');

        if (feedback) {
          const texto = boton.dataset.feedback || (esCorrecta ? '¡Correcto!' : 'No es la opción correcta.');
          feedback.textContent = texto;
          feedback.classList.remove('ok', 'ko');
          feedback.classList.add('show', esCorrecta ? 'ok' : 'ko');
        }

        estado.set(pregunta, esCorrecta ? 'correcta' : 'incorrecta');
        if (reintentar) reintentar.classList.add('show');
        actualizarScore();
      }

      botones.forEach((boton) => {
        boton.addEventListener('click', () => resolver(boton));
      });

      if (reintentar) {
        reintentar.addEventListener('click', () => {
          botones.forEach((b) => {
            b.disabled = false;
            b.classList.remove('correcta', 'incorrecta');
          });
          if (feedback) {
            feedback.classList.remove('show', 'ok', 'ko');
            feedback.textContent = '';
          }
          reintentar.classList.remove('show');
          estado.delete(pregunta);
          actualizarScore();
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.quiz').forEach(initQuiz);
  });
})();
