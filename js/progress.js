/* =============================================
   PROGRESS TRACKER — progress.js

   PSEUDOCODE OVERVIEW:
   1. On page load, read saved progress from sessionStorage
   2. Progress = object tracking which lessons are complete
      and quiz scores per pillar
   3. Provide functions to:
      a. markLessonComplete(pillar) — mark a pillar done
      b. saveQuizScore(pillar, score, total) — save quiz result
      c. getProgress() — return the full progress object
      d. getPercentComplete() — calculate % of pillars done
      e. updateProgressUI() — update the nav bar progress fill
      f. updateCardStatuses() — update "Not started" / "✓ Completed"
         labels on the homepage pillar cards
   4. Uses sessionStorage (not localStorage) so progress
      resets when the browser tab is closed, as per proposal
   ============================================= */

/* ─────────────────────────────────────────────
   DATA COLLECTION — Google Forms integration
   HOW TO SET UP:
   1. Create a Google Form with 3 short-answer fields:
      - Field 1: "page"       → entry ID goes in ENTRY_PAGE
      - Field 2: "event"      → entry ID goes in ENTRY_EVENT
      - Field 3: "value"      → entry ID goes in ENTRY_VALUE
   2. Open the form → three-dot menu → "Get pre-filled link"
      Fill dummy values, copy the URL, extract:
      - FORM_ID: the long string in the URL after /e/
      - Entry IDs: the entry.XXXXXXXXX numbers
   3. Paste your values below and set COLLECTION_ENABLED = true
   ───────────────────────────────────────────── */
var COLLECTION_ENABLED = false; // set to true once form is set up
var FORM_ACTION = 'https://docs.google.com/forms/d/e/YOUR_FORM_ID_HERE/formResponse';
var ENTRY_PAGE  = 'entry.000000001'; // replace with real entry ID
var ENTRY_EVENT = 'entry.000000002'; // replace with real entry ID
var ENTRY_VALUE = 'entry.000000003'; // replace with real entry ID

function logEvent(page, event, value) {
  if (!COLLECTION_ENABLED) return;
  var url = FORM_ACTION
    + '?' + ENTRY_PAGE  + '=' + encodeURIComponent(page)
    + '&' + ENTRY_EVENT + '=' + encodeURIComponent(event)
    + '&' + ENTRY_VALUE + '=' + encodeURIComponent(value);
  /* no-cors fetch — response is opaque but the form still records it */
  fetch(url, { method: 'POST', mode: 'no-cors' }).catch(function() {});
}


/* ─────────────────────────────────────────────
   STEP 1: DEFINE DEFAULT PROGRESS STRUCTURE
   Each pillar tracks:
   - completed: boolean (has the learner finished the lesson?)
   - quizScore: number or null (score on the quiz)
   - quizTotal: number (total questions in the quiz)
   ───────────────────────────────────────────── */
const DEFAULT_PROGRESS = {
  shahada: { completed: false, quizScore: null, quizTotal: 3 },
  salah:   { completed: false, quizScore: null, quizTotal: 3 },
  zakat:   { completed: false, quizScore: null, quizTotal: 3 },
  sawm:    { completed: false, quizScore: null, quizTotal: 3 },
  hajj:    { completed: false, quizScore: null, quizTotal: 3 }
};

/* Total number of pillars (used for % calculation) */
const TOTAL_PILLARS = 5;

/* Key used to store progress in sessionStorage */
const STORAGE_KEY = 'fivePillarsProgress';


/* ─────────────────────────────────────────────
   STEP 2: LOAD PROGRESS FROM SESSION STORAGE
   PSEUDOCODE:
   - Try reading from sessionStorage
   - IF data exists: parse it from JSON string
   - ELSE: use DEFAULT_PROGRESS and save it
   ───────────────────────────────────────────── */
function getProgress() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    /* If parsing fails, reset to default */
    console.warn('Progress data corrupted, resetting:', e);
  }
  /* No saved data found — initialize with defaults */
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROGRESS));
  return { ...DEFAULT_PROGRESS };
}


/* ─────────────────────────────────────────────
   STEP 3: SAVE PROGRESS TO SESSION STORAGE
   PSEUDOCODE:
   - Convert progress object to JSON string
   - Write to sessionStorage under STORAGE_KEY
   ───────────────────────────────────────────── */
function saveProgress(progress) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}


/* ─────────────────────────────────────────────
   STEP 4: MARK A LESSON AS COMPLETE
   PSEUDOCODE:
   - Get current progress
   - Set completed = true for the given pillar
   - Save back to sessionStorage
   - Update the UI (progress bar + card labels)
   ───────────────────────────────────────────── */
function markLessonComplete(pillarName) {
  const progress = getProgress();

  /* Only update if pillar exists in our tracking */
  if (progress[pillarName]) {
    progress[pillarName].completed = true;
    saveProgress(progress);
    updateProgressUI();
    updateCardStatuses();
    renderHomeCheckinWidget();
    renderPageCheckWidget();
  }
}


/* ─────────────────────────────────────────────
   STEP 5: SAVE A QUIZ SCORE
   PSEUDOCODE:
   - Get current progress
   - Set quizScore = number of correct answers
   - Set quizTotal = total questions asked
   - Save and refresh UI
   ───────────────────────────────────────────── */
function saveQuizScore(pillarName, score, total) {
  const progress = getProgress();

  if (progress[pillarName]) {
    progress[pillarName].quizScore = score;
    progress[pillarName].quizTotal = total;
    saveProgress(progress);
    updateProgressUI();
  }
}


/* ─────────────────────────────────────────────
   STEP 6: CALCULATE PERCENTAGE COMPLETE
   PSEUDOCODE:
   - Count how many pillars have completed = true
   - Divide by TOTAL_PILLARS (5)
   - Return as integer percentage (0–100)
   ───────────────────────────────────────────── */
function getPercentComplete() {
  const progress = getProgress();
  let completed = 0;

  /* Loop through each pillar and count completed ones */
  for (const pillar in progress) {
    if (progress[pillar].completed) {
      completed++;
    }
  }

  return Math.round((completed / TOTAL_PILLARS) * 100);
}


/* ─────────────────────────────────────────────
   STEP 7: UPDATE THE NAVBAR PROGRESS BAR
   PSEUDOCODE:
   - Calculate current percentage
   - Set the width of #progress-fill to that %
   - Update the #progress-text label (e.g. "40%")
   - If elements don't exist on this page, do nothing
   ───────────────────────────────────────────── */
function updateProgressUI() {
  const percent = getPercentComplete();
  const completedCount = getCompletedCount();

  /* Find the progress bar fill element */
  const fill = document.getElementById('progress-fill');
  const text = document.getElementById('progress-text');

  if (fill) {
    fill.style.width = percent + '%';
  }
  if (text) {
    text.textContent = 'Pillars: ' + completedCount + '/' + TOTAL_PILLARS;
  }
}


/* ─────────────────────────────────────────────
   STEP 8: UPDATE HOMEPAGE CARD & SIDEBAR STATUSES
   PSEUDOCODE:
   - Update homepage #status-{pillar} badges
   - Update lesson sidebar #sidebar-{pillar} checkmarks
   ───────────────────────────────────────────── */
function updateCardStatuses() {
  const progress = getProgress();

  for (const pillar in progress) {
    const statusEl = document.getElementById('status-' + pillar);

    if (statusEl) {
      if (progress[pillar].completed) {
        statusEl.textContent = '✓ Completed';
        statusEl.style.color = '#2ECC71';
      } else if (progress[pillar].quizScore !== null) {
        statusEl.textContent = 'In Progress';
        statusEl.style.color = '#E8B96A';
      }
    }

    const sidebarEl = document.getElementById('sidebar-' + pillar);
    if (sidebarEl && progress[pillar].completed) {
      sidebarEl.classList.add('completed');
      const checkEl = sidebarEl.querySelector('.sidebar-check');
      if (checkEl) {
        checkEl.textContent = '✓';
      }
    }
  }
}


/* ─────────────────────────────────────────────
   STEP 9: NATURAL LEARNING CHECK-INS
   1. Homepage Start Check ("How familiar are you with Islam?")
   2. End-of-Page Quick Check on every topic page
   3. Homepage Reflection ("Do you understand what Islam truly teaches now?")
   ───────────────────────────────────────────── */
const CONFIDENCE_KEY = 'fivePillarsReflection';

const PRE_OPTIONS = [
  { id: 'new',    title: 'New to it',          desc: "I don't know much about Islam yet" },
  { id: 'little', title: 'Heard a little',     desc: 'Mostly from news or social media' },
  { id: 'some',   title: 'Know some basics',   desc: 'Familiar with a few ideas, still have questions' },
  { id: 'well',   title: 'Pretty familiar',    desc: 'Already know the Five Pillars and core beliefs' }
];

const POST_OPTIONS = [
  { id: 'yes',      title: 'Yes, I understand better now',    desc: 'Islam feels much clearer than before' },
  { id: 'somewhat', title: 'A little clearer',                desc: 'Cleared up some doubts I had' },
  { id: 'no',       title: 'Same as before',                  desc: 'Nothing really changed for me' }
];

const TOPIC_QUESTIONS = {
  shahada: { label: 'Shahada',       q: 'Do you have a clearer picture of what Muslims believe about God?' },
  salah:   { label: 'Salah',         q: 'Does Muslim prayer make more sense to you after this?' },
  zakat:   { label: 'Zakat',         q: 'Do you understand Zakat and charity in Islam better now?' },
  sawm:    { label: 'Sawm',          q: 'Do you feel you understand Ramadan and fasting better now?' },
  hajj:    { label: 'Hajj',          q: 'Do you have a clearer understanding of the purpose of Hajj?' },
  wudu:    { label: 'Wudu',          q: 'Do you understand what Wudu is and why Muslims do it?' },
  eid:     { label: 'Eid',           q: 'Do you feel you understand what Eid celebrations are about?' },
  myths:   { label: 'Myth or Fact',  q: 'Did these cards clear up common misconceptions about Islam?' },
  faq:     { label: 'FAQ',           q: 'Did these answers clear up your questions about Islam?' }
};

function getReflectionData() {
  try {
    const saved = sessionStorage.getItem(CONFIDENCE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn('Reflection data reset:', e);
  }
  return { pre: null, post: null, pageChecks: {} };
}

function saveReflectionData(data) {
  sessionStorage.setItem(CONFIDENCE_KEY, JSON.stringify(data));
}

function getCompletedCount() {
  const progress = getProgress();
  let count = 0;
  for (const pillar in progress) {
    if (progress[pillar].completed) count++;
  }
  return count;
}

function setPreFamiliarity(id) {
  const data = getReflectionData();
  data.pre = id;
  saveReflectionData(data);
  logEvent('homepage', 'pre_familiarity', id);
  renderHomeCheckinWidget();
}

function setPostUnderstanding(id) {
  const data = getReflectionData();
  data.post = id;
  saveReflectionData(data);
  logEvent('homepage', 'post_understanding', id);
  renderHomeCheckinWidget();
}

function resetHomeReflection() {
  const data = getReflectionData();
  data.pre = null;
  data.post = null;
  saveReflectionData(data);
  renderHomeCheckinWidget();
}

function setPageCheck(topic, val) {
  const data = getReflectionData();
  if (!data.pageChecks) data.pageChecks = {};
  data.pageChecks[topic] = val;
  saveReflectionData(data);
  logEvent(topic, 'page_check', val);
  renderPageCheckWidget();
}

function renderHomeCheckinWidget() {
  const container = document.getElementById('home-confidence-widget');
  if (!container) return;

  const data = getReflectionData();
  const completedCount = getCompletedCount();
  const pageChecks = data.pageChecks || {};
  const checkedTopics = Object.keys(pageChecks).map(function(k) {
    return TOPIC_QUESTIONS[k] ? TOPIC_QUESTIONS[k].label : k;
  });

  /* STATE 3: BOTH ANSWERED → NATURAL BEFORE VS AFTER SUMMARY */
  if (data.pre && data.post) {
    const preObj  = PRE_OPTIONS.find(function(o) { return o.id === data.pre; }) || PRE_OPTIONS[0];
    const postObj = POST_OPTIONS.find(function(o) { return o.id === data.post; }) || POST_OPTIONS[0];

    let msgTitle, msgBody, outcomeClass = '';
    if (data.post === 'yes') {
      msgTitle = 'Glad this site helped make Islam clearer!';
      msgBody  = 'Helping replace confusion and media stereotypes with real understanding is the whole goal of this project.';
    } else if (data.post === 'somewhat') {
      msgTitle = 'Happy it cleared up some questions!';
      msgBody  = 'Want to explore more? Check out Myth or Fact or FAQ for direct answers to common questions.';
    } else {
      outcomeClass = 'neutral';
      msgTitle = 'Thank you for your honest feedback.';
      msgBody  = 'Try flipping through Myth or Fact or browsing the Women in Islam and Misconceptions tabs on the FAQ page.';
    }

    const topicNote = checkedTopics.length > 0
      ? '<p style="font-size:0.82rem; color:var(--text-muted); margin-top:0.65rem;">Pages you checked in on: <strong style="color:var(--cream);">' + checkedTopics.join(', ') + '</strong></p>'
      : '';

    container.innerHTML = `
      <div class="confidence-card">
        <div class="confidence-header">
          <div>
            <span class="badge badge-gold">Your Reflection</span>
            <h3>Did This Website Help?</h3>
          </div>
          <button type="button" class="confidence-reset" onclick="resetHomeReflection()">↺ Start Over</button>
        </div>

        <div class="confidence-compare">
          <div class="compare-stat">
            <div class="compare-stat-tag">Where You Started</div>
            <div class="compare-stat-score">${preObj.title}</div>
            <div class="compare-stat-desc">${preObj.desc}</div>
          </div>
          <div class="compare-arrow">→</div>
          <div class="compare-stat after">
            <div class="compare-stat-tag">How You Feel Now</div>
            <div class="compare-stat-score">${postObj.title}</div>
            <div class="compare-stat-desc">${postObj.desc}</div>
          </div>
        </div>

        <div class="confidence-outcome ${outcomeClass}">
          <div>
            <strong style="color:var(--white);">${msgTitle}</strong><br/>
            <span style="color:var(--text-body); font-size:0.86rem;">${msgBody}</span>
          </div>
          <a href="pages/myth-or-fact.html" class="btn btn-outline btn-sm">Explore Myth or Fact →</a>
        </div>
        ${topicNote}
      </div>
    `;
    return;
  }

  /* STATE 2: STARTING POINT SAVED → ASK NATURAL AFTER-EXPLORING QUESTION */
  if (data.pre) {
    const preObj = PRE_OPTIONS.find(function(o) { return o.id === data.pre; }) || PRE_OPTIONS[0];
    const progressText = completedCount > 0
      ? completedCount + ' of ' + TOTAL_PILLARS + ' pillars completed'
      : (checkedTopics.length > 0 ? checkedTopics.length + ' page check-in(s) shared' : 'Explore any topic freely below');

    container.innerHTML = `
      <div class="confidence-card">
        <div class="confidence-header">
          <div>
            <span class="badge badge-gold">After Exploring</span>
            <h3>Do You Feel You Understand What Islam Truly Teaches Now?</h3>
            <p class="confidence-sub">Whenever you're done exploring the site, come back here and let us know if it helped.</p>
          </div>
          <button type="button" class="confidence-reset" onclick="resetHomeReflection()">↺ Change Start Answer</button>
        </div>

        <div class="confidence-meta">
          <span><strong>Where you started:</strong> <span class="text-gold">${preObj.title}</span></span>
          <span><strong>Progress:</strong> ${progressText}</span>
        </div>

        <div class="checkin-options">
          ${POST_OPTIONS.map(function(opt) {
            return `<button type="button" class="checkin-btn" onclick="setPostUnderstanding('${opt.id}')">
              <strong>${opt.title}</strong>
              <span>${opt.desc}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    `;
    return;
  }

  /* STATE 1: FIRST VISIT → NATURAL STARTING QUESTION */
  container.innerHTML = `
    <div class="confidence-card">
      <div class="confidence-header">
        <div>
          <span class="badge badge-gold">Before You Start</span>
          <h3>How Familiar Are You With Islam Right Now?</h3>
          <p class="confidence-sub">Pick where you're starting from — once you're done exploring, you can check back in to see if things make more sense.</p>
        </div>
      </div>

      <div class="checkin-options">
        ${PRE_OPTIONS.map(function(opt) {
          return `<button type="button" class="checkin-btn" onclick="setPreFamiliarity('${opt.id}')">
            <strong>${opt.title}</strong>
            <span>${opt.desc}</span>
          </button>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderPageCheckWidget() {
  const container = document.getElementById('page-check-widget');
  if (!container) return;

  const topic = container.dataset.topic;
  const info = TOPIC_QUESTIONS[topic];
  if (!info) return;

  const data = getReflectionData();
  const answer = data.pageChecks ? data.pageChecks[topic] : null;

  const altLink = (topic === 'faq')
    ? '<a href="myth-or-fact.html" style="font-size:0.82rem;">Explore Myth or Fact →</a>'
    : '<a href="faq.html" style="font-size:0.82rem;">Browse FAQ →</a>';

  let replyHTML = '';
  if (answer === 'yes') {
    replyHTML = `
      <div class="page-check-reply">
        <span style="color:#5CE68A;">✓ Glad this helped make ${info.label} clearer!</span>
        <a href="../index.html#confidence-section" style="font-size:0.82rem;">Share overall reflection on Home →</a>
      </div>`;
  } else if (answer === 'somewhat') {
    replyHTML = `
      <div class="page-check-reply">
        <span style="color:var(--gold-light);">✓ Thanks for checking in!</span>
        ${altLink}
      </div>`;
  } else if (answer === 'same') {
    replyHTML = `
      <div class="page-check-reply">
        <span style="color:var(--text-body);">Got it — your understanding stayed the same as before. Thanks for the honest feedback!</span>
        ${altLink}
      </div>`;
  } else if (answer === 'no') {
    replyHTML = `
      <div class="page-check-reply">
        <span style="color:var(--text-body);">Thanks for the honest feedback — this didn't clear things up yet. Feel free to explore more answers.</span>
        ${altLink}
      </div>`;
  }

  container.innerHTML = `
    <div class="page-check-box">
      <h4>${info.q}</h4>
      <div class="page-check-btns">
        <button type="button" class="page-check-btn ${answer === 'yes' ? 'selected' : ''}" onclick="setPageCheck('${topic}', 'yes')">Yes, much clearer</button>
        <button type="button" class="page-check-btn ${answer === 'somewhat' ? 'selected-neutral' : ''}" onclick="setPageCheck('${topic}', 'somewhat')">A little clearer</button>
        <button type="button" class="page-check-btn ${answer === 'same' ? 'selected-neutral' : ''}" onclick="setPageCheck('${topic}', 'same')">Same as before</button>
        <button type="button" class="page-check-btn ${answer === 'no' ? 'selected-neutral' : ''}" onclick="setPageCheck('${topic}', 'no')">Not really</button>
      </div>
      ${replyHTML}
    </div>
  `;
}


/* ─────────────────────────────────────────────
   STEP 10: INITIALIZE ON PAGE LOAD
   ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  updateProgressUI();
  updateCardStatuses();
  renderHomeCheckinWidget();
  renderPageCheckWidget();
});
