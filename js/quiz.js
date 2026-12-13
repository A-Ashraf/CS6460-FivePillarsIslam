/* =============================================
   QUIZ ENGINE — quiz.js

   PSEUDOCODE OVERVIEW:
   1. Accept a quiz configuration (array of questions)
   2. Render one question at a time inside a container
   3. When user clicks an answer:
      a. Disable all options (prevent re-answering)
      b. Highlight correct answer green
      c. IF wrong: highlight selected answer red
      d. Show feedback explanation below
      e. Track score (correct count)
   4. "Next Question" advances to the next question
   5. After last question: show summary with score
      and option to retry or return to homepage
   6. Save quiz score to progress tracker (progress.js)
   ============================================= */


/* ─────────────────────────────────────────────
   STEP 1: INITIALIZE QUIZ
   PSEUDOCODE:
   - Called from each lesson page with:
     - containerId: the DOM element to render into
     - questions: array of question objects
     - pillarName: which pillar this quiz belongs to
   - Sets up state: currentQuestion = 0, score = 0
   - Renders the first question
   ───────────────────────────────────────────── */
function initQuiz(containerId, questions, pillarName) {
  const container = document.getElementById(containerId);
  if (!container) return;

  /* Quiz state */
  let currentQuestion = 0;
  let score = 0;
  let answered = false;

  /* Render the first question */
  renderQuestion();


  /* ─────────────────────────────────────────
     STEP 2: RENDER A SINGLE QUESTION
     PSEUDOCODE:
     - Clear the container
     - Show question counter ("Question 1 of 3")
     - Show the question text
     - Loop through options: create a button for each
     - Add "Next" button (hidden until answered)
     ─────────────────────────────────────────── */
  function renderQuestion() {
    answered = false;
    const q = questions[currentQuestion];

    container.innerHTML = `
      <!-- Quiz question counter -->
      <p class="quiz-counter">Question ${currentQuestion + 1} of ${questions.length}</p>

      <!-- The question text -->
      <p class="quiz-question">${q.question}</p>

      <!-- Answer options (generated below) -->
      <div class="quiz-options" id="quiz-options">
        ${q.options.map(function(opt, i) {
          return `<button class="quiz-option" data-index="${i}" id="quiz-opt-${i}">
            ${String.fromCharCode(65 + i)}. ${opt}
          </button>`;
        }).join('')}
      </div>

      <!-- Feedback area (hidden until an answer is selected) -->
      <div class="quiz-feedback" id="quiz-feedback"></div>

      <!-- Navigation buttons -->
      <div class="quiz-nav">
        ${currentQuestion > 0
          ? '<button class="btn btn-outline btn-sm" id="quiz-prev">← Previous</button>'
          : ''}
        <button class="btn btn-primary btn-sm" id="quiz-next" style="display:none;">
          ${currentQuestion < questions.length - 1 ? 'Next Question →' : 'See Results →'}
        </button>
        ${answered 
          ? `<span class="quiz-counter" style="margin-left:auto;">Score: ${score}/${currentQuestion + 1}</span>`
          : `<span class="quiz-counter" style="margin-left:auto;">Score: ${score}</span>`
        }
      </div>
    `;

    /* ───────────────────────────────────────
       STEP 3: ATTACH CLICK HANDLERS TO OPTIONS
       PSEUDOCODE:
       - For each option button:
         - On click → call handleAnswer(index)
       ─────────────────────────────────────── */
    const optionButtons = container.querySelectorAll('.quiz-option');
    optionButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        if (!answered) {
          handleAnswer(parseInt(btn.dataset.index));
        }
      });
    });

    /* Attach Previous button handler (if it exists) */
    const prevBtn = document.getElementById('quiz-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function() {
        if (currentQuestion > 0) {
          currentQuestion--;
          renderQuestion();
        }
      });
    }

    /* Attach Next button handler */
    const nextBtn = document.getElementById('quiz-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        if (currentQuestion < questions.length - 1) {
          /* Move to next question */
          currentQuestion++;
          renderQuestion();
        } else {
          /* Last question — show results summary */
          showResults();
        }
      });
    }
  }


  /* ─────────────────────────────────────────
     STEP 4: HANDLE ANSWER SELECTION
     PSEUDOCODE:
     - Mark quiz as answered (prevent double-clicks)
     - Get the correct answer index from question data
     - IF selected == correct:
       → Highlight selected green (.correct)
       → Increment score
       → Show positive feedback
     - ELSE:
       → Highlight selected red (.incorrect)
       → Highlight correct option green (.correct)
       → Show corrective feedback
     - Disable all option buttons
     - Show the "Next" button
     ─────────────────────────────────────────── */
  function handleAnswer(selectedIndex) {
    answered = true;
    const q = questions[currentQuestion];
    const correctIndex = q.correct;
    const optionButtons = container.querySelectorAll('.quiz-option');
    const feedbackEl = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('quiz-next');

    /* Disable all options so user can't change answer */
    optionButtons.forEach(function(btn) {
      btn.disabled = true;
    });

    if (selectedIndex === correctIndex) {
      /* CORRECT ANSWER */
      optionButtons[selectedIndex].classList.add('correct');
      score++;

      /* Show positive feedback with explanation */
      feedbackEl.className = 'quiz-feedback correct show';
      feedbackEl.innerHTML = `✅ Correct! ${q.explanation}`;
    } else {
      /* WRONG ANSWER */
      optionButtons[selectedIndex].classList.add('incorrect');
      optionButtons[correctIndex].classList.add('correct');

      /* Show corrective feedback with explanation */
      feedbackEl.className = 'quiz-feedback incorrect show';
      feedbackEl.innerHTML = `❌ Not quite. The correct answer is "${q.options[correctIndex]}." ${q.explanation}`;
    }

    /* Show the Next button */
    if (nextBtn) {
      nextBtn.style.display = 'inline-flex';
    }
  }


  /* ─────────────────────────────────────────
     STEP 5: SHOW RESULTS SUMMARY
     PSEUDOCODE:
     - Clear the container
     - Show final score (e.g. "2 out of 3")
     - Show a message based on performance:
       → 100%: "Perfect score!" 
       → 67%+: "Great job!"
       → Below: "Keep learning!"
     - Save score to progress tracker (progress.js)
     - Mark lesson as complete
     - Offer: "Retry Quiz" or "Next Lesson" buttons
     ─────────────────────────────────────────── */
  function showResults() {
    const percent = Math.round((score / questions.length) * 100);

    /* Determine performance message */
    let message, emoji;
    if (percent === 100) {
      message = "Perfect score! You've mastered this pillar.";
      emoji = '🌟';
    } else if (percent >= 67) {
      message = "Great job! You have a solid understanding.";
      emoji = '👏';
    } else {
      message = "Keep learning! Review the lesson and try again.";
      emoji = '📖';
    }

    /* Save score to session progress */
    if (typeof saveQuizScore === 'function') {
      saveQuizScore(pillarName, score, questions.length);
    }
    if (typeof logEvent === 'function') {
      logEvent(pillarName, 'quiz_score', score + '/' + questions.length);
    }

    /* Mark lesson as complete (even with imperfect score) */
    if (typeof markLessonComplete === 'function') {
      markLessonComplete(pillarName);
    }

    /* Render results */
    container.innerHTML = `
      <div class="text-center" style="padding: 2rem 0;">
        <div style="font-size: 3rem; margin-bottom: 1rem;">${emoji}</div>
        <h2>Quiz Complete!</h2>
        <div class="divider divider-center"></div>
        <p style="font-size: 1.2rem; color: var(--white); margin: 1rem 0;">
          You scored <strong class="text-gold">${score} out of ${questions.length}</strong> (${percent}%)
        </p>
        <p class="text-muted">${message}</p>
        <div class="flex-center gap-2 mt-4">
          <button class="btn btn-outline" onclick="location.reload()">Retry Quiz</button>
          <a href="../index.html" class="btn btn-primary">Back to Home →</a>
        </div>
      </div>
    `;
  }
}
