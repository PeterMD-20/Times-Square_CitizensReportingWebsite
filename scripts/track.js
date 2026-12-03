const STORAGE_KEY = 'crw-reports';

// true  = new reports move through the stages over a few minutes (good for demos)
// false = every report stays on "Submitted"
const DEMO_ADVANCE = true;

// Minutes since submission at which each stage is reached
// (Submitted, Received, Under Review, Assigned, In Progress, Resolved)
const STAGE_MINUTES = [0, 1, 2, 3, 5, 8];

const form = document.getElementById('tracking-form');
const input = document.getElementById('reference-number');
const errorBox = document.getElementById('error-message');
const resultCard = document.getElementById('result-section');

function getReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function getStageIndex(createdAt) {
  if (!DEMO_ADVANCE) return 0;
  const minutes = (Date.now() - new Date(createdAt).getTime()) / 60000;
  let stage = 0;
  STAGE_MINUTES.forEach((threshold, i) => {
    if (minutes >= threshold) stage = i;
  });
  return stage;
}

function showReport(report) {
  const items = document.querySelectorAll('#timeline .timeline-item');
  const stage = getStageIndex(report.createdAt);

  document.getElementById('result-reference').textContent = report.reference;
  document.getElementById('result-subject').textContent = report.subject;
  document.getElementById('result-category').textContent = report.category;
  document.getElementById('result-location').textContent = report.location;
  document.getElementById('result-description').textContent = report.description;
  document.getElementById('result-date').textContent =
    new Date(report.createdAt).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

  items.forEach((item, i) => {
    item.classList.toggle('pending', i > stage);
  });
  const badge = document.getElementById('result-status');
badge.textContent = items[stage].querySelector('h4').textContent;

// Change the badge color depending on the stage
badge.classList.remove('submitted', 'resolved');
if (stage === 0) badge.classList.add('submitted');
if (stage === items.length - 1) badge.classList.add('resolved');

  errorBox.classList.add('d-none');
  resultCard.classList.remove('d-none');
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const reference = input.value.trim().toUpperCase();
  const report = getReports().find(r => r.reference === reference);

  if (report) {
    showReport(report);
  } else {
    resultCard.classList.add('d-none');
    errorBox.classList.remove('d-none');
  }
});