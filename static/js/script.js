document.addEventListener('DOMContentLoaded', () => {
    // Theme Switcher Logic
    const toggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const icon = toggleBtn.querySelector('i');

    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateIcon(savedTheme);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateIcon(newTheme);
    });

    function updateIcon(theme) {
        if (theme === 'dark') {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        } else {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    }

    const roleSelect = document.getElementById('role-select');
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('resume-file');
    const fileNameDisplay = document.getElementById('file-name');
    const form = document.getElementById('analyze-form');
    const uploadSection = document.getElementById('upload-section');
    const resultsSection = document.getElementById('results-section');
    const analyzeBtn = document.getElementById('analyze-btn');

    // Fetch Roles
    fetch('/roles')
        .then(response => response.json())
        .then(roles => {
            roles.forEach(role => {
                const option = document.createElement('option');
                option.value = role;
                option.textContent = role;
                roleSelect.appendChild(option);
            });

            // Add Custom Role option
            const customOption = document.createElement('option');
            customOption.value = 'Custom Role';
            customOption.textContent = '➕ Custom Role';
            roleSelect.appendChild(customOption);

            // Initialize Select2
            $(roleSelect).select2({
                placeholder: "Select or search for a role",
                allowClear: true,
                width: '100%',
                dropdownAutoWidth: true
            });

            // Sync Select2 change with native change event if needed
            $(roleSelect).on('select2:select', function (e) {
                // No extra action needed as form submission uses native name attr, 
                // but if we had other listeners they might need this.
            });
        });

    // Handle Role Selection Change
    const customRoleInputs = document.getElementById('custom-role-inputs');
    roleSelect.addEventListener('change', () => {
        if (roleSelect.value === 'Custom Role') {
            customRoleInputs.style.display = 'block';
            document.querySelector('input[name="custom_role_name"]').required = true;
            document.querySelector('textarea[name="custom_skills"]').required = true;
        } else {
            customRoleInputs.style.display = 'none';
            document.querySelector('input[name="custom_role_name"]').required = false;
            document.querySelector('textarea[name="custom_skills"]').required = false;
        }
    });

    // Drag & Drop
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            updateFileName();
        }
    });

    fileInput.addEventListener('change', updateFileName);

    function updateFileName() {
        if (fileInput.files.length > 0) {
            fileNameDisplay.textContent = `Selected: ${fileInput.files[0].name}`;
        }
    }

    // Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!fileInput.files.length) {
            alert('Please upload a resume first.');
            return;
        }

        analyzeBtn.textContent = 'Analyzing...';
        analyzeBtn.disabled = true;

        const formData = new FormData(form);

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                displayResults(data);
            } else {
                alert(data.error || 'Something went wrong');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to the server.');
        } finally {
            analyzeBtn.textContent = 'Analyze Resume';
            analyzeBtn.disabled = false;
        }
    });

    function displayResults(data) {
        uploadSection.style.display = 'none';
        resultsSection.style.display = 'block';

        // Set Dynamic Heading
        const headingElement = document.getElementById('analysis-heading');
        let selectedRole = roleSelect.value;

        if (selectedRole === 'Custom Role') {
            const customRoleName = document.querySelector('input[name="custom_role_name"]').value;
            selectedRole = customRoleName || 'Custom';
        }

        headingElement.textContent = `Analysis for ${selectedRole} Role`;

        // Animate Score
        const scoreCircle = document.getElementById('score-circle');
        const scoreInner = document.querySelector('.score-inner');
        const score = Math.round(data.score);

        scoreInner.textContent = `${score}%`;
        scoreCircle.style.background = `conic-gradient(var(--accent-green) ${score}%, rgba(255,255,255,0.1) 0%)`;

        // Missing Skills
        const skillsContainer = document.getElementById('missing-skills-container');
        skillsContainer.innerHTML = '';
        if (data.missing_skills.length === 0) {
            skillsContainer.innerHTML = '<p class="text-muted">Great match! No major skills missing.</p>';
        } else {
            data.missing_skills.forEach(skill => {
                const tag = document.createElement('span');
                tag.className = 'skill-tag';
                tag.textContent = skill;
                skillsContainer.appendChild(tag);
            });
        }

        // Resources
        const resourcesContainer = document.getElementById('resources-container');
        resourcesContainer.innerHTML = '';
        data.recommendations.forEach(rec => {
            const div = document.createElement('div');
            div.className = 'resource-card';
            div.innerHTML = `
                <div>
                    <strong>${rec.skill}</strong>
                    <span style="display:block; font-size:0.8rem; color:var(--text-muted);">${rec.platform}</span>
                </div>
                <a href="${rec.link}" target="_blank" class="resource-link">Start Learning <i class="fas fa-arrow-right"></i></a>
            `;
            resourcesContainer.appendChild(div);
        });
    }

    // Handle "Select Other Role" / Back Button
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            resultsSection.style.display = 'none';
            uploadSection.style.display = 'block';
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
