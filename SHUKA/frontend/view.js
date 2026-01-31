document.addEventListener('DOMContentLoaded', function() {
    console.log('View page loaded');
    
    // Получаем URL из адресной строки
    const path = window.location.pathname;
    const url = path.split('/view/')[1];
    
    if (!url) {
        document.getElementById('resumeContainer').innerHTML = `
            <div class="error">
                <h2><i class="fas fa-exclamation-triangle"></i> Резюме не найдено</h2>
                <p>Проверьте ссылку или создайте новое резюме</p>
                <a href="/" class="btn primary">Создать резюме</a>
            </div>
        `;
        return;
    }
    
    // Загружаем резюме
    loadResume(url);
    
    // Кнопка печати
    document.getElementById('printBtn').addEventListener('click', function() {
        window.print();
    });
    
    // Кнопка поделиться
    document.getElementById('shareBtn').addEventListener('click', function() {
        if (navigator.share) {
            navigator.share({
                title: 'Мое резюме',
                text: 'Посмотрите мое резюме, созданное в ResumeBuilder',
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Ссылка скопирована в буфер!');
        }
    });
});

async function loadResume(url) {
    try {
        const response = await fetch(`/api/resumes/${url}`);
        const result = await response.json();
        
        if (result.success) {
            renderResume(result.data);
            updateStats(result.data);
        } else {
            showError(result.error);
        }
    } catch (error) {
        console.error('Load error:', error);
        showError('Ошибка загрузки резюме');
    }
}

function renderResume(data) {
    const container = document.getElementById('resumeContainer');
    
    // Генерируем HTML резюме
    const html = `
        <div class="resume template${data.template || 1}">
            ${data.avatar ? `
                <div class="avatar-container">
                    <img src="${data.avatar}" alt="Аватар">
                </div>
            ` : ''}
            
            <header class="resume-header">
                <h1>${data.name || 'Без имени'}</h1>
                <p class="title">${data.title || 'Специалист'}</p>
                <div class="contacts">
                    ${data.email ? `<p><i class="fas fa-envelope"></i> ${data.email}</p>` : ''}
                    ${data.github ? `<p><i class="fab fa-github"></i> ${data.github.replace('https://', '')}</p>` : ''}
                </div>
            </header>
            
            ${data.skills ? `
                <section class="resume-section">
                    <h2><i class="fas fa-cogs"></i> Навыки</h2>
                    <div class="skills-list">
                        ${data.skills.split(',').map(skill => `
                            <span class="skill-tag">${skill.trim()}</span>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${data.experience ? `
                <section class="resume-section">
                    <h2><i class="fas fa-briefcase"></i> Опыт работы</h2>
                    <div class="experience">
                        ${data.experience.split('\n').map(line => `
                            <p>${line}</p>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${data.projects ? `
                <section class="resume-section">
                    <h2><i class="fas fa-project-diagram"></i> Проекты</h2>
                    <div class="projects">
                        ${data.projects.split('\n').map(line => `
                            <p>${line}</p>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${data.education ? `
                <section class="resume-section">
                    <h2><i class="fas fa-graduation-cap"></i> Образование</h2>
                    <div class="education">
                        ${data.education.split('\n').map(line => `
                            <p>${line}</p>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${data.languages ? `
                <section class="resume-section">
                    <h2><i class="fas fa-language"></i> Языки</h2>
                    <div class="languages">
                        ${data.languages.split('\n').map(line => `
                            <p>${line}</p>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${data.certificates ? `
                <section class="resume-section">
                    <h2><i class="fas fa-certificate"></i> Сертификаты</h2>
                    <div class="certificates">
                        ${data.certificates.split('\n').map(line => `
                            <p>${line}</p>
                        `).join('')}
                    </div>
                </section>
            ` : ''}
            
            <footer class="resume-footer">
                <p><i class="fas fa-calendar"></i> Создано: ${new Date(data.createdAt).toLocaleDateString('ru-RU')}</p>
                ${data.updatedAt ? `<p><i class="fas fa-edit"></i> Обновлено: ${new Date(data.updatedAt).toLocaleDateString('ru-RU')}</p>` : ''}
            </footer>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Применяем цвет skill-tag в зависимости от шаблона
    const skillTags = container.querySelectorAll('.skill-tag');
    skillTags.forEach(tag => {
        if (data.template === 2) {
            tag.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
        } else if (data.template === 3) {
            tag.style.background = '#2d3748';
            tag.style.color = 'white';
            tag.style.borderRadius = '5px';
        } else {
            tag.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    });
}

function updateStats(data) {
    const statsContainer = document.getElementById('stats');
    statsContainer.innerHTML = `
        <div class="stats-card">
            <h3><i class="fas fa-chart-bar"></i> Статистика</h3>
            <p><i class="fas fa-eye"></i> Просмотров: <strong>${data.views || 0}</strong></p>
            <p><i class="fas fa-calendar"></i> Создано: ${new Date(data.createdAt).toLocaleDateString('ru-RU')}</p>
            ${data.updatedAt ? `<p><i class="fas fa-sync-alt"></i> Обновлено: ${new Date(data.updatedAt).toLocaleDateString('ru-RU')}</p>` : ''}
        </div>
    `;
}

function showError(message) {
    document.getElementById('resumeContainer').innerHTML = `
        <div class="error">
            <h2><i class="fas fa-exclamation-triangle"></i> Ошибка</h2>
            <p>${message}</p>
            <a href="/" class="btn primary">Вернуться на главную</a>
        </div>
    `;
}

// Добавляем стили для страницы просмотра
const viewStyles = document.createElement('style');
viewStyles.textContent = `
    .resume-container {
        max-width: 1000px;
        margin: 0 auto;
        padding: 20px;
    }
    
    .view-actions {
        display: flex;
        justify-content: center;
        gap: 15px;
        margin: 30px 0;
        flex-wrap: wrap;
    }
    
    .stats-card {
        background: #f7fafc;
        padding: 20px;
        border-radius: 10px;
        border-left: 4px solid #667eea;
        max-width: 300px;
        margin: 30px auto;
    }
    
    .stats-card h3 {
        margin-top: 0;
        color: #4a5568;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .loading {
        text-align: center;
        padding: 50px;
        color: #667eea;
        font-size: 1.2rem;
    }
    
    .error {
        text-align: center;
        padding: 50px;
        color: #f56565;
    }
    
    .error h2 {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }
    
    @media print {
        .view-actions, .stats, footer {
            display: none !important;
        }
        
        .resume {
            box-shadow: none !important;
            border: none !important;
        }
    }
`;
document.head.appendChild(viewStyles);