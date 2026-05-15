document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('roadmapForm');
    const goalInput = document.getElementById('goalInput');
    const generateBtn = document.getElementById('generateBtn');
    const btnText = generateBtn.querySelector('.btn-text');
    const loader = generateBtn.querySelector('.loader');
    const roadmapContainer = document.getElementById('roadmapContainer');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const goal = goalInput.value.trim();
        if (!goal) return;

        // UI Loading State
        setLoading(true);
        roadmapContainer.innerHTML = '';
        roadmapContainer.classList.add('hidden');

        try {
            const response = await fetch('/generate_roadmap', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ goal }),
            });

            const data = await response.json();

            if (response.ok) {
                renderRoadmap(data);
            } else {
                showError(data.error || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            showError('Failed to connect to the server.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        generateBtn.disabled = isLoading;
        if (isLoading) {
            btnText.style.display = 'none';
            loader.classList.add('active');
        } else {
            btnText.style.display = 'block';
            loader.classList.remove('active');
        }
    }

    function renderRoadmap(data) {
        roadmapContainer.classList.remove('hidden');
        
        const headerHtml = `
            <div class="roadmap-header">
                <h2 class="roadmap-title">${data.title}</h2>
                <p class="roadmap-desc">${data.description}</p>
            </div>
        `;

        const stepsHtml = data.steps.map((step, index) => `
            <div class="step-card" style="animation-delay: ${index * 0.1}s">
                <div class="step-number">${index + 1}</div>
                <div class="step-content">
                    <h3>${step.title}</h3>
                    <p>${step.description}</p>
                    <div class="resources-list">
                        ${step.resources.map(res => `
                            <a href="${res.url}" target="_blank" class="resource-tag">
                                🔗 ${res.name}
                            </a>
                        `).join('')}
                    </div>
                </div>
            </div>
        `).join('');

        roadmapContainer.innerHTML = headerHtml + stepsHtml;
    }

    function showError(message) {
        roadmapContainer.classList.remove('hidden');
        roadmapContainer.innerHTML = `
            <div class="step-card" style="border-color: #ef4444;">
                <div class="step-content">
                    <h3 style="color: #ef4444;">Error</h3>
                    <p>${message}</p>
                </div>
            </div>
        `;
    }
});
