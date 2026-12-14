/* ==========================================================================
   Motor de autoevaluación (multiple choice) — Manual Financiero Joven AR
   Uso: cada bloque .quiz-section trae <script type="application/json" class="quiz-data">
   con un array de preguntas: [{q, options:[...], correct: index, explain}]
   ========================================================================== */

(function () {
  function buildQuiz(section) {
    const dataTag = section.querySelector('.quiz-data');
    if (!dataTag) return;
    let questions;
    try {
      questions = JSON.parse(dataTag.textContent);
    } catch (e) {
      console.error('Quiz JSON inválido', e);
      return;
    }

    const wrap = document.createElement('div');
    let answered = 0;
    let correctCount = 0;

    questions.forEach((item, qIndex) => {
      const qDiv = document.createElement('div');
      qDiv.className = 'quiz-question';

      const qText = document.createElement('div');
      qText.className = 'q-text';
      qText.textContent = (qIndex + 1) + '. ' + item.q;
      qDiv.appendChild(qText);

      const optsDiv = document.createElement('div');
      optsDiv.className = 'quiz-options';

      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback';

      item.options.forEach((opt, oIndex) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option';
        btn.textContent = opt;
        btn.addEventListener('click', function () {
          if (btn.dataset.locked) return;
          const allBtns = optsDiv.querySelectorAll('.quiz-option');
          allBtns.forEach(b => { b.dataset.locked = '1'; b.disabled = true; });

          if (oIndex === item.correct) {
            btn.classList.add('correct');
            feedback.className = 'quiz-feedback show ok';
            feedback.textContent = '✅ ¡Correcto! ' + (item.explain || '');
            correctCount++;
          } else {
            btn.classList.add('incorrect');
            allBtns[item.correct].classList.add('correct');
            feedback.className = 'quiz-feedback show bad';
            feedback.textContent = '❌ Esa no es. ' + (item.explain || '');
          }
          answered++;
          if (answered === questions.length) {
            showScore();
          }
        });
        optsDiv.appendChild(btn);
      });

      qDiv.appendChild(optsDiv);
      qDiv.appendChild(feedback);
      wrap.appendChild(qDiv);
    });

    const scoreBox = document.createElement('div');
    scoreBox.className = 'quiz-score';
    scoreBox.style.display = 'none';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-outline quiz-reset';
    resetBtn.textContent = '🔄 Volver a intentar';
    resetBtn.style.display = 'none';

    function showScore() {
      scoreBox.style.display = 'block';
      const pct = Math.round((correctCount / questions.length) * 100);
      let msg = '';
      if (pct === 100) msg = '🏆 ¡Puntaje perfecto! Dominás el tema.';
      else if (pct >= 60) msg = '👍 ¡Bien! Repasá lo que falló y seguís sólido.';
      else msg = '📚 Vale la pena releer el capítulo antes de seguir.';
      scoreBox.textContent = `Resultado: ${correctCount}/${questions.length} (${pct}%) — ${msg}`;
      resetBtn.style.display = 'block';
    }

    section.appendChild(wrap);
    section.appendChild(scoreBox);
    section.appendChild(resetBtn);

    // allow full re-render on reset
    function buildQuizContent() {
      const clone = section.cloneNode(false);
      clone.appendChild(dataTag.cloneNode(true));
      section.parentNode.replaceChild(clone, section);
      buildQuiz(clone);
      return clone;
    }
    resetBtn.addEventListener('click', function () {
      buildQuizContent();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.quiz-section').forEach(buildQuiz);
  });
})();
