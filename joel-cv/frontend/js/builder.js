const builderState = {
  experience: [
    {
      role: 'Senior Software Engineer',
      company: 'Northstar Labs',
      dates: '2022 - Present',
      location: 'Remote',
      bullets: [
        'Led development of a Python-based analytics platform that improved operational reporting speed by 38%.',
        'Built resilient microservices and streamlined deployment workflows to reduce release time by 30%.',
      ],
    },
  ],
  education: [
    {
      degree: 'B.S. Computer Science',
      school: 'University of Michigan',
      dates: '2015 - 2019',
      location: 'Ann Arbor, MI',
    },
  ],
  projects: [
    {
      name: 'AI Resume Optimizer',
      description: 'Built a resume enhancement platform using Flask and AI-driven keyword analysis.',
      bullets: [
        'Improved ATS keyword matching by integrating NLP-based resume scoring and tailored recommendations.',
        'Delivered a user-friendly experience that increased engagement and conversion by 27%.',
      ],
    },
  ],
};

function renderExperienceList() {
  const container = document.getElementById('experience-list');
  container.innerHTML = builderState.experience
    .map(
      (item, index) => `
        <div class="p-4 border border-slate-200 rounded-xl space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label class="field">
              <span>Role</span>
              <input type="text" data-group="experience" data-index="${index}" data-field="role" value="${escapeHtml(item.role || '')}" />
            </label>
            <label class="field">
              <span>Company</span>
              <input type="text" data-group="experience" data-index="${index}" data-field="company" value="${escapeHtml(item.company || '')}" />
            </label>
            <label class="field">
              <span>Dates</span>
              <input type="text" data-group="experience" data-index="${index}" data-field="dates" value="${escapeHtml(item.dates || '')}" />
            </label>
            <label class="field">
              <span>Location</span>
              <input type="text" data-group="experience" data-index="${index}" data-field="location" value="${escapeHtml(item.location || '')}" />
            </label>
          </div>
          <label class="field">
            <span>Achievement bullets</span>
            <textarea rows="3" data-group="experience" data-index="${index}" data-field="bullets" placeholder="Add achievements separated by line breaks">${(item.bullets || []).join('\n')}</textarea>
          </label>
          <div class="flex justify-between items-center gap-3">
            <button class="secondary-btn" data-action="enhance-experience" data-index="${index}">Enhance with AI</button>
            <button class="text-red-600 font-medium" data-action="remove-experience" data-index="${index}">Remove</button>
          </div>
        </div>
      `
    )
    .join('');
}

function renderEducationList() {
  const container = document.getElementById('education-list');
  container.innerHTML = builderState.education
    .map(
      (item, index) => `
        <div class="p-4 border border-slate-200 rounded-xl space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label class="field">
              <span>Degree</span>
              <input type="text" data-group="education" data-index="${index}" data-field="degree" value="${escapeHtml(item.degree || '')}" />
            </label>
            <label class="field">
              <span>School</span>
              <input type="text" data-group="education" data-index="${index}" data-field="school" value="${escapeHtml(item.school || '')}" />
            </label>
            <label class="field">
              <span>Dates</span>
              <input type="text" data-group="education" data-index="${index}" data-field="dates" value="${escapeHtml(item.dates || '')}" />
            </label>
            <label class="field">
              <span>Location</span>
              <input type="text" data-group="education" data-index="${index}" data-field="location" value="${escapeHtml(item.location || '')}" />
            </label>
          </div>
          <button class="text-red-600 font-medium" data-action="remove-education" data-index="${index}">Remove</button>
        </div>
      `
    )
    .join('');
}

function renderProjectsList() {
  const container = document.getElementById('projects-list');
  container.innerHTML = builderState.projects
    .map(
      (item, index) => `
        <div class="p-4 border border-slate-200 rounded-xl space-y-3">
          <label class="field">
            <span>Project Name</span>
            <input type="text" data-group="projects" data-index="${index}" data-field="name" value="${escapeHtml(item.name || '')}" />
          </label>
          <label class="field">
            <span>Description</span>
            <textarea rows="2" data-group="projects" data-index="${index}" data-field="description">${escapeHtml(item.description || '')}</textarea>
          </label>
          <label class="field">
            <span>Project bullets</span>
            <textarea rows="3" data-group="projects" data-index="${index}" data-field="bullets" placeholder="Add bullets separated by line breaks">${(item.bullets || []).join('\n')}</textarea>
          </label>
          <div class="flex justify-between items-center gap-3">
            <button class="secondary-btn" data-action="enhance-project" data-index="${index}">Enhance with AI</button>
            <button class="text-red-600 font-medium" data-action="remove-project" data-index="${index}">Remove</button>
          </div>
        </div>
      `
    )
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function syncBuilderStateFromInputs() {
  const personalInfo = {
    name: document.getElementById('name').value,
    title: document.getElementById('title').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    location: document.getElementById('location').value,
    website: document.getElementById('website').value,
    linkedin: document.getElementById('linkedin').value,
  };

  const summary = document.getElementById('summary').value;
  const skills = document.getElementById('skills').value;

  const experience = Array.from(document.querySelectorAll('[data-group="experience"]')).reduce((acc, input) => {
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!acc[index]) acc[index] = {};
    if (field === 'bullets') {
      acc[index][field] = input.value.split('\n').map(item => item.trim()).filter(Boolean);
    } else {
      acc[index][field] = input.value;
    }
    return acc;
  }, []);

  const education = Array.from(document.querySelectorAll('[data-group="education"]')).reduce((acc, input) => {
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!acc[index]) acc[index] = {};
    acc[index][field] = input.value;
    return acc;
  }, []);

  const projects = Array.from(document.querySelectorAll('[data-group="projects"]')).reduce((acc, input) => {
    const index = Number(input.dataset.index);
    const field = input.dataset.field;
    if (!acc[index]) acc[index] = {};
    if (field === 'bullets') {
      acc[index][field] = input.value.split('\n').map(item => item.trim()).filter(Boolean);
    } else {
      acc[index][field] = input.value;
    }
    return acc;
  }, []);

  return {
    personal_info: personalInfo,
    summary,
    skills,
    experience,
    education,
    projects,
  };
}

function renderPreview() {
  const resume = syncBuilderStateFromInputs();
  const preview = document.getElementById('resume-preview');
  const experiences = resume.experience.filter(item => Object.values(item).some(Boolean));
  const educations = resume.education.filter(item => Object.values(item).some(Boolean));
  const projects = resume.projects.filter(item => Object.values(item).some(Boolean));

  const personal = resume.personal_info;
  const contact = [personal.email, personal.phone, personal.location, personal.website, personal.linkedin].filter(Boolean).join(' • ');

  preview.innerHTML = `
    <div class="preview-header">
      <div class="preview-name">${escapeHtml(personal.name || 'Your Name')}</div>
      <div class="preview-title">${escapeHtml(personal.title || 'Your Title')}</div>
      <div class="preview-meta">${escapeHtml(contact)}</div>
    </div>

    ${resume.summary ? `
      <div class="preview-section">
        <h3>Professional Summary</h3>
        <p>${escapeHtml(resume.summary)}</p>
      </div>
    ` : ''}

    ${experiences.length ? `
      <div class="preview-section">
        <h3>Experience</h3>
        ${experiences.map(item => `
          <div class="preview-item">
            <div class="preview-role">${escapeHtml(item.role || 'Role')}</div>
            <div class="preview-company">${escapeHtml(item.company || '')}${item.company && item.dates ? ' • ' : ''}${escapeHtml(item.dates || '')}${item.location ? ` • ${escapeHtml(item.location)}` : ''}</div>
            <ul class="preview-bullets">
              ${(item.bullets || []).map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${educations.length ? `
      <div class="preview-section">
        <h3>Education</h3>
        ${educations.map(item => `
          <div class="preview-item">
            <div class="preview-role">${escapeHtml(item.degree || 'Degree')}</div>
            <div class="preview-company">${escapeHtml(item.school || '')}${item.dates ? ` • ${escapeHtml(item.dates)}` : ''}${item.location ? ` • ${escapeHtml(item.location)}` : ''}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${resume.skills ? `
      <div class="preview-section">
        <h3>Skills</h3>
        <p>${escapeHtml(resume.skills)}</p>
      </div>
    ` : ''}

    ${projects.length ? `
      <div class="preview-section">
        <h3>Projects</h3>
        ${projects.map(item => `
          <div class="preview-item">
            <div class="preview-role">${escapeHtml(item.name || 'Project')}</div>
            <p>${escapeHtml(item.description || '')}</p>
            <ul class="preview-bullets">
              ${(item.bullets || []).map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

function addExperience() {
  builderState.experience.push({ role: '', company: '', dates: '', location: '', bullets: [''] });
  renderExperienceList();
  renderPreview();
}

function addEducation() {
  builderState.education.push({ degree: '', school: '', dates: '', location: '' });
  renderEducationList();
  renderPreview();
}

function addProject() {
  builderState.projects.push({ name: '', description: '', bullets: [''] });
  renderProjectsList();
  renderPreview();
}

async function enhanceBulletGroup(groupType, index) {
  const item = builderState[groupType][index];
  const bullets = item.bullets || [];
  if (!bullets.length) return;

  try {
    const result = await apiRequest('/api/enhance-bullet', {
      method: 'POST',
      body: JSON.stringify({ bullets }),
    });

    if (result.enhanced_bullets && result.enhanced_bullets.length) {
      item.bullets = result.enhanced_bullets;
      if (groupType === 'experience') renderExperienceList();
      if (groupType === 'projects') renderProjectsList();
      renderPreview();
    }
  } catch (error) {
    alert(error.message || 'Unable to enhance bullets right now.');
  }
}

function bindBuilderEvents() {
  document.getElementById('add-experience').addEventListener('click', addExperience);
  document.getElementById('add-education').addEventListener('click', addEducation);
  document.getElementById('add-project').addEventListener('click', addProject);

  document.addEventListener('input', (event) => {
    const target = event.target;
    const group = target.dataset.group;
    if (!group) return;

    const index = Number(target.dataset.index);
    const field = target.dataset.field;
    if (Number.isNaN(index) || !field) return;

    const item = builderState[group][index];
    if (!item) return;

    if (field === 'bullets') {
      item.bullets = target.value.split('\n').map(entry => entry.trim()).filter(Boolean);
    } else {
      item[field] = target.value;
    }

    renderPreview();
  });

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const index = Number(button.dataset.index);

    if (action === 'remove-experience') {
      builderState.experience.splice(index, 1);
      renderExperienceList();
      renderPreview();
    }

    if (action === 'remove-education') {
      builderState.education.splice(index, 1);
      renderEducationList();
      renderPreview();
    }

    if (action === 'remove-project') {
      builderState.projects.splice(index, 1);
      renderProjectsList();
      renderPreview();
    }

    if (action === 'enhance-experience') {
      await enhanceBulletGroup('experience', index);
    }

    if (action === 'enhance-project') {
      await enhanceBulletGroup('projects', index);
    }
  });

  document.querySelectorAll('input, textarea').forEach((element) => {
    element.addEventListener('input', renderPreview);
  });

  document.getElementById('download-pdf').addEventListener('click', async () => {
    const resumeData = syncBuilderStateFromInputs();
    try {
      await downloadPdf(resumeData);
    } catch (error) {
      alert(error.message || 'Failed to generate PDF.');
    }
  });
}

function initializeBuilder() {
  renderExperienceList();
  renderEducationList();
  renderProjectsList();
  bindBuilderEvents();
  renderPreview();
}

window.addEventListener('DOMContentLoaded', initializeBuilder);
