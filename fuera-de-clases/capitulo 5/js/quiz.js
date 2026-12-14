/* ====================================================
   Motor de autoevaluación reutilizable para todos los
   capítulos del manual.
   Estructura esperada por cada quiz:

   <div class="quiz-section" data-quiz>
     <div class="quiz-question" data-correct="b" data-fb-correct="..." data-fb-incorrect="...">
       <p class="q-text">Enunciado</p>
       <div class="quiz-options">
         <label class="quiz-option"><input type="radio" name="qX" value="a"> Texto</label>
         ...
       </div>
       <div class="quiz-feedback"></div>
     </div>
     ...
     <div class="quiz-actions">
       <button class="btn quiz-check">Corregir respuestas</button>
       <button class="btn quiz-reset" style="background:#888;">Reintentar</button>
     </div>
     <div class="quiz-score"></div>
   </div>
==================================================== */

(function () {
  function setupQuiz(quizEl) {
    const questions = quizEl.querySelectorAll('.quiz-question');
    const checkBtn = quizEl.querySelector('.quiz-check');
    const resetBtn = quizEl.querySelector('.quiz-reset');
    const scoreEl = quizEl.querySelector('.quiz-score');

    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        let correctCount = 0;
        let answeredCount = 0;

        questions.forEach(function (q) {
          const correctValue = q.getAttribute('data-correct');
          const selected = q.querySelector('input[type="radio"]:checked');
          const feedbackEl = q.querySelector('.quiz-feedback');
          const options = q.querySelectorAll('.quiz-option');

          options.forEach(function (opt) {
            opt.classList.remove('correct', 'incorrect');
          });

          if (!selected) {
            if (feedbackEl) {
              feedbackEl.textContent = 'Elegí una opción antes de corregir.';
              feedbackEl.className = 'quiz-feedback show bad';
            }
            return;
          }

          answeredCount++;
          const chosenLabel = selected.closest('.quiz-option');

          if (selected.value === correctValue) {
            correctCount++;
            if (chosenLabel) chosenLabel.classList.add('correct');
            if (feedbackEl) {
              feedbackEl.textContent = '✅ ' + (q.getAttribute('data-fb-correct') || '¡Correcto!');
              feedbackEl.className = 'quiz-feedback show ok';
            }
          } else {
            if (chosenLabel) chosenLabel.classList.add('incorrect');
            const correctLabel = q.querySelector('input[value="' + correctValue + '"]');
            if (correctLabel) {
              const correctOpt = correctLabel.closest('.quiz-option');
              if (correctOpt) correctOpt.classList.add('correct');
            }
            if (feedbackEl) {
              feedbackEl.textContent = '❌ ' + (q.getAttribute('data-fb-incorrect') || 'Respuesta incorrecta. Revisá la opción marcada en verde.');
              feedbackEl.className = 'quiz-feedback show bad';
            }
          }
        });

        if (scoreEl) {
          scoreEl.textContent = 'Puntaje: ' + correctCount + ' de ' + questions.length + ' correctas.' +
            (correctCount === questions.length ? ' 🎉 ¡Excelente, dominás el capítulo!' :
             correctCount >= questions.length / 2 ? ' 👍 Vas bien, repasá lo que falló.' :
             ' 📚 Te recomendamos releer el capítulo antes de seguir.');
          scoreEl.className = 'quiz-score show';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        questions.forEach(function (q) {
          q.querySelectorAll('input[type="radio"]').forEach(function (r) { r.checked = false; });
          q.querySelectorAll('.quiz-option').forEach(function (opt) {
            opt.classList.remove('correct', 'incorrect');
          });
          const feedbackEl = q.querySelector('.quiz-feedback');
          if (feedbackEl) {
            feedbackEl.textContent = '';
            feedbackEl.className = 'quiz-feedback';
          }
        });
        if (scoreEl) {
          scoreEl.textContent = '';
          scoreEl.className = 'quiz-score';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-quiz]').forEach(setupQuiz);
  });
})();
