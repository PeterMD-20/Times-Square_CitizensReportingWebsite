const STORAGE_KEY = 'crw-reports';

const form = document.getElementById('report-form');
const successBox = document.getElementById('success-message');
const referenceText = document.getElementById('new-reference');

function getReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveReports(reports) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return true;
  } catch {
    return false;
  }
}

function makeReference(reports) {
  const year = new Date().getFullYear();
  const next = String(reports.length + 1).padStart(3, '0');
  return `CR-${year}-${next}`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  successBox.classList.add('d-none');

  // Show Bootstrap's error messages on any invalid field
  form.classList.add('was-validated');
  if (!form.checkValidity()) {
    return;
  }

  const reports = getReports();
  const reference = makeReference(reports);
  const mediaFile = document.getElementById('media').files[0];

  reports.push({
    reference: reference,
    subject: document.getElementById('subject').value.trim(),
    category: document.getElementById('category').value,
    location: document.getElementById('location').value.trim(),
    description: document.getElementById('description').value.trim(),
    media: mediaFile ? mediaFile.name : null,
    createdAt: new Date().toISOString()
  });

  if (!saveReports(reports)) {
    alert('Could not save your report. Your browser may be blocking local storage.');
    return;
  }

  referenceText.textContent = reference;
  successBox.classList.remove('d-none');
  successBox.focus();
  successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });

  form.reset();
  form.classList.remove('was-validated');
});