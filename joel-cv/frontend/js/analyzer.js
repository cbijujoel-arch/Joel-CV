let selectedResumeFile = null;

function renderKeywordChips(containerId, keywords, type) {
  const container = document.getElementById(containerId);
  if (!keywords || !keywords.length) {
    container.innerHTML = '<span class="text-sm text-slate-500">No keywords available.</span>';
    return;
  }

  container.innerHTML = keywords
    .map(keyword => `<span class="chip ${type}">${escapeHtml(keyword)}</span>`)
    .join('');
}

function renderList(containerId, items) {
  const container = document.getElementById(containerId);
  if (!items || !items.length) {
    container.innerHTML = '<li class="text-sm text-slate-500">No items to display.</li>';
    return;
  }

  container.innerHTML = items.map(item => `<li>${escapeHtml(item)}</li>`).join('');
}

function resetAnalysisUI() {
  renderKeywordChips('matched-keywords', [], 'matched');
  renderKeywordChips('missing-keywords', [], 'missing');
  renderList('strengths-list', []);
  renderList('improvements-list', []);
  document.getElementById('score-badge').textContent = '0%';
  document.getElementById('score-meter').style.width = '0%';
}

function bindAnalyzerEvents() {
  const uploadInput = document.getElementById('resume-upload');
  const uploadZone = document.querySelector('.upload-zone');

  uploadInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    selectedResumeFile = file;
    document.getElementById('upload-status').textContent = `Selected: ${file.name}`;
  });

  uploadZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    uploadZone.style.borderColor = '#2563eb';
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = '#cbd5e1';
  });

  uploadZone.addEventListener('drop', (event) => {
    event.preventDefault();
    uploadZone.style.borderColor = '#cbd5e1';
    const file = event.dataTransfer.files[0];
    if (!file) return;
    selectedResumeFile = file;
    document.getElementById('upload-status').textContent = `Selected: ${file.name}`;
  });

  document.getElementById('analyze-btn').addEventListener('click', async () => {
    if (!selectedResumeFile) {
      alert('Please choose a PDF resume first.');
      return;
    }

    const jobDescription = document.getElementById('job-description').value.trim();
    if (!jobDescription) {
      alert('Please paste a job description to analyse the resume.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('resume', selectedResumeFile);
      formData.append('job_description', jobDescription);

      const result = await uploadAnalysisRequest(formData);
      document.getElementById('score-badge').textContent = `${result.ats_score || 0}%`;
      document.getElementById('score-meter').style.width = `${result.ats_score || 0}%`;
      renderKeywordChips('matched-keywords', result.matched_keywords || [], 'matched');
      renderKeywordChips('missing-keywords', result.missing_keywords || [], 'missing');
      renderList('strengths-list', result.strengths || []);
      renderList('improvements-list', result.improvements || []);
    } catch (error) {
      alert(error.message || 'Unable to analyze the resume.');
    }
  });
}

function initializeAnalyzer() {
  resetAnalysisUI();
  bindAnalyzerEvents();
}

window.addEventListener('DOMContentLoaded', initializeAnalyzer);
