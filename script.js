        // Variables globales
        let isDarkTheme = false;
        let activities = JSON.parse('[]') || [];
        
        // Elementos del DOM
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('nav-menu');
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.section');
        const mainFab = document.getElementById('mainFab');
        const fabOptions = document.getElementById('fabOptions');
        const fabEdit = document.getElementById('fabEdit');
        const fabTheme = document.getElementById('fabTheme');
        const fabUser = document.getElementById('fabUser');
        const fabClose = document.getElementById('fabClose');
        const navbar = document.getElementById('navbar');
        const activityForm = document.getElementById('activityForm');

        // Inicialización
        document.addEventListener('DOMContentLoaded', function() {
            initializeApp();
            setupEventListeners();
            setCurrentDate();
            loadSavedTheme();
        });

        function initializeApp() {
            // Animación inicial de elementos
            const timelineItems = document.querySelectorAll('.timeline-item');
            timelineItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.animationDelay = `${index * 0.2}s`;
                }, 100);
            });
        }

        function setupEventListeners() {
            // Menú hamburguesa
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // Enlaces de navegación
            navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const sectionId = link.getAttribute('data-section');
                    showSection(sectionId);
                    updateActiveLink(link);
                    
                    // Cerrar menú móvil
                    if (window.innerWidth <= 768) {
                        hamburger.classList.remove('active');
                        navMenu.classList.remove('active');
                    }
                });
            });

            // Botones flotantes
            mainFab.addEventListener('click', toggleFabOptions);
            fabEdit.addEventListener('click', () => {
                showSection('insert');
                updateActiveLink(document.querySelector('[data-section="insert"]'));
                toggleFabOptions();
            });
            
            fabTheme.addEventListener('click', () => {
                toggleTheme();
                toggleFabOptions();
            });
            
            fabUser.addEventListener('click', () => {
                showSection('account');
                updateActiveLink(document.querySelector('[data-section="account"]'));
                toggleFabOptions();
            });
            
            fabClose.addEventListener('click', () => {
                document.querySelector('.floating-buttons').style.display = 'none';
            });

            // Scroll effect para navbar
            window.addEventListener('scroll', () => {
                if (window.scrollY > 100) {
                    navbar.classList.add('scrolled');
                    mainFab.style.opacity = '0.7';
                } else {
                    navbar.classList.remove('scrolled');
                    mainFab.style.opacity = '1';
                }
            });

            // Formulario de actividad
            activityForm.addEventListener('submit', handleActivitySubmit);

            // Smooth scroll
            document.addEventListener('click', (e) => {
                if (e.target.classList.contains('view-full-day')) {
                    e.preventDefault();
                    // Aquí iría la lógica para mostrar el día completo
                    alert('Función "Ver día completo" en desarrollo');
                }
            });
        }

        function showSection(sectionId) {
            sections.forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(sectionId).classList.add('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function updateActiveLink(activeLink) {
            navLinks.forEach(link => link.classList.remove('active'));
            activeLink.classList.add('active');
        }

        function toggleFabOptions() {
            fabOptions.classList.toggle('active');
            mainFab.style.transform = fabOptions.classList.contains('active') 
                ? 'scale(1.1) rotate(45deg)' 
                : 'scale(1) rotate(0deg)';
        }

        function toggleTheme() {
            isDarkTheme = !isDarkTheme;
            document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');
            fabTheme.textContent = isDarkTheme ? '☀️' : '🌙';
            
            // Guardar preferencia
            try {
                // En un entorno real, aquí guardarías en localStorage
                console.log('Tema guardado:', isDarkTheme ? 'dark' : 'light');
            } catch (e) {
                console.log('No se puede guardar la preferencia de tema');
            }
        }

        function loadSavedTheme() {
            // En un entorno real, aquí cargarías desde localStorage
            const savedTheme = false; // localStorage.getItem('theme') === 'dark';
            if (savedTheme) {
                toggleTheme();
            }
        }

        function setCurrentDate() {
            const today = new Date();
            const dateInput = document.getElementById('activityDate');
            if (dateInput) {
                dateInput.value = today.toISOString().split('T')[0];
            }
        }

        function handleActivitySubmit(e) {
            e.preventDefault();
            
            const formData = new FormData(activityForm);
            const newActivity = {
                date: formData.get('date'),
                title: formData.get('title'),
                description: formData.get('description'),
                mood: formData.get('mood'),
                timestamp: new Date().toISOString()
            };

            // Agregar la nueva actividad
            activities.unshift(newActivity);
            
            // Mostrar mensaje de éxito
            showNotification('✅ Actividad guardada exitosamente!', 'success');
            
            // Limpiar formulario
            activityForm.reset();
            setCurrentDate();
            
            // Actualizar timeline
            updateTimeline();
            
            // Volver al inicio
            setTimeout(() => {
                showSection('home');
                updateActiveLink(document.querySelector('[data-section="home"]'));
            }, 1500);
        }

        function updateTimeline() {
            const timelineContainer = document.querySelector('.timeline-container');
            const timelineLine = timelineContainer.querySelector('.timeline-line');
            
            // Limpiar timeline actual (excepto la línea)
            const existingItems = timelineContainer.querySelectorAll('.timeline-item');
            existingItems.forEach(item => item.remove());
            
            // Recrear timeline con actividades actualizadas
            activities.forEach((activity, index) => {
                const timelineItem = createTimelineItem(activity, index);
                timelineContainer.appendChild(timelineItem);
            });
        }

        function createTimelineItem(activity, index) {
            const activityDate = new Date(activity.date);
            const dayNames = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
            const monthNames = [
                'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
            ];
            
            const dayLetter = dayNames[activityDate.getDay()];
            const dayNumber = activityDate.getDate().toString().padStart(2, '0');
            const monthName = monthNames[activityDate.getMonth()];
            
            const moodEmoji = {
                'excelente': '😄',
                'bueno': '😊',
                'neutral': '😐',
                'regular': '😕',
                'malo': '😢'
            };

            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.style.animationDelay = `${index * 0.1}s`;
            
            if (index % 2 === 1) {
                timelineItem.style.flexDirection = 'row-reverse';
            }

            timelineItem.innerHTML = `
                <div class="timeline-date">
                    <div class="date-display">${dayNumber}</div>
                    <div class="month-display">${monthName}</div>
                </div>
                <div class="timeline-content">
                    <div class="day-indicator">${dayLetter}</div>
                    <h3 class="activity-title">
                        ${activity.mood ? moodEmoji[activity.mood] + ' ' : ''}${activity.title}
                    </h3>
                    <p class="activity-description">${activity.description || 'Sin descripción adicional'}</p>
                    <a href="#" class="view-full-day" onclick="viewFullDay('${activity.timestamp}')">Ver día completo</a>
                </div>
                <div class="timeline-dot"></div>
            `;

            return timelineItem;
        }

        function viewFullDay(timestamp) {
            const activity = activities.find(a => a.timestamp === timestamp);
            if (activity) {
                showActivityModal(activity);
            }
        }

        function showActivityModal(activity) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>${activity.title}</h2>
                        <button class="modal-close" onclick="closeModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p><strong>Fecha:</strong> ${new Date(activity.date).toLocaleDateString('es-ES')}</p>
                        ${activity.mood ? `<p><strong>Estado de ánimo:</strong> ${activity.mood}</p>` : ''}
                        <p><strong>Descripción:</strong></p>
                        <p>${activity.description || 'Sin descripción adicional'}</p>
                    </div>
                </div>
            `;

            // Agregar estilos del modal
            if (!document.querySelector('#modal-styles')) {
                const modalStyles = document.createElement('style');
                modalStyles.id = 'modal-styles';
                modalStyles.textContent = `
                    .modal-overlay {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(0, 0, 0, 0.5);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 2000;
                        animation: fadeIn 0.3s ease;
                    }
                    .modal-content {
                        background: var(--card-bg);
                        border-radius: 12px;
                        max-width: 500px;
                        width: 90%;
                        max-height: 80vh;
                        overflow-y: auto;
                        box-shadow: var(--shadow-hover);
                        animation: slideUp 0.3s ease;
                    }
                    .modal-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 1.5rem;
                        border-bottom: 2px solid var(--border-color);
                    }
                    .modal-header h2 {
                        margin: 0;
                        color: var(--primary-color);
                    }
                    .modal-close {
                        background: none;
                        border: none;
                        font-size: 1.5rem;
                        cursor: pointer;
                        color: var(--text-light);
                        padding: 0;
                        width: 30px;
                        height: 30px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        transition: all 0.3s ease;
                    }
                    .modal-close:hover {
                        background: var(--accent-color);
                        color: white;
                    }
                    .modal-body {
                        padding: 1.5rem;
                        line-height: 1.6;
                    }
                    @keyframes slideUp {
                        from {
                            opacity: 0;
                            transform: translateY(50px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }
                `;
                document.head.appendChild(modalStyles);
            }

            document.body.appendChild(modal);
            
            // Cerrar modal al hacer click fuera
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal();
                }
            });
        }

        function closeModal() {
            const modal = document.querySelector('.modal-overlay');
            if (modal) {
                modal.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => {
                    document.body.removeChild(modal);
                }, 300);
            }
        }

        function showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.textContent = message;

            // Agregar estilos de notificación si no existen
            if (!document.querySelector('#notification-styles')) {
                const notificationStyles = document.createElement('style');
                notificationStyles.id = 'notification-styles';
                notificationStyles.textContent = `
                    .notification {
                        position: fixed;
                        top: 100px;
                        right: 30px;
                        padding: 1rem 1.5rem;
                        border-radius: 8px;
                        color: white;
                        font-weight: 500;
                        box-shadow: var(--shadow-hover);
                        z-index: 1500;
                        animation: slideInRight 0.3s ease, slideOutRight 0.3s ease 2.7s;
                    }
                    .notification-success {
                        background: #28a745;
                    }
                    .notification-error {
                        background: #dc3545;
                    }
                    .notification-info {
                        background: var(--primary-color);
                    }
                    @keyframes slideInRight {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                    @keyframes slideOutRight {
                        from {
                            transform: translateX(0);
                            opacity: 1;
                        }
                        to {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                    }
                `;
                document.head.appendChild(notificationStyles);
            }

            document.body.appendChild(notification);

            // Remover notificación después de 3 segundos
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 3000);
        }

        // Funciones de exportación
        function exportToCSV() {
            if (activities.length === 0) {
                showNotification('No hay actividades para exportar', 'error');
                return;
            }

            const headers = ['Fecha', 'Título', 'Descripción', 'Estado de Ánimo'];
            const csvContent = [
                headers.join(','),
                ...activities.map(activity => [
                    activity.date,
                    `"${activity.title}"`,
                    `"${activity.description || ''}"`,
                    activity.mood || ''
                ].join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `actividades_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            showNotification('📄 Archivo CSV descargado exitosamente', 'success');
        }

        function exportToPDF() {
            showNotification('📄 Funcionalidad de exportación a PDF en desarrollo', 'info');
        }

        // Función para cargar datos de ejemplo (solo para demostración)
        function loadSampleData() {
            if (activities.length === 0) {
                const sampleActivities = [
                    {
                        date: '2025-08-09',
                        title: 'Día productivo de desarrollo',
                        description: 'Completé la aplicación de registro diario con línea de tiempo. Implementé todas las funcionalidades requeridas incluyendo tema oscuro, botones flotantes y navegación responsive.',
                        mood: 'excelente',
                        timestamp: new Date('2025-08-09T10:00:00').toISOString()
                    },
                    {
                        date: '2025-08-08',
                        title: 'Planificación y diseño',
                        description: 'Dediqué tiempo a planificar la estructura de la aplicación y crear los mockups iniciales. Definí la paleta de colores y el sistema de navegación.',
                        mood: 'bueno',
                        timestamp: new Date('2025-08-08T14:30:00').toISOString()
                    },
                    {
                        date: '2025-08-07',
                        title: 'Reunión de requerimientos',
                        description: 'Analicé en detalle todos los requerimientos del proyecto. Identifiqué las funcionalidades principales y comencé a bosquejar la arquitectura de la aplicación.',
                        mood: 'bueno',
                        timestamp: new Date('2025-08-07T09:15:00').toISOString()
                    }
                ];
                activities = sampleActivities;
                updateTimeline();
            }
        }

        // Funciones adicionales de utilidad
        function searchActivities(query) {
            return activities.filter(activity => 
                activity.title.toLowerCase().includes(query.toLowerCase()) ||
                activity.description.toLowerCase().includes(query.toLowerCase())
            );
        }

        function filterActivitiesByDate(startDate, endDate) {
            return activities.filter(activity => {
                const activityDate = new Date(activity.date);
                return activityDate >= new Date(startDate) && activityDate <= new Date(endDate);
            });
        }

        function getActivityStats() {
            const stats = {
                total: activities.length,
                byMood: {},
                byMonth: {},
                averageDescriptionLength: 0
            };

            activities.forEach(activity => {
                // Stats por estado de ánimo
                if (activity.mood) {
                    stats.byMood[activity.mood] = (stats.byMood[activity.mood] || 0) + 1;
                }

                // Stats por mes
                const month = new Date(activity.date).toLocaleString('es-ES', { month: 'long' });
                stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;

                // Longitud promedio de descripciones
                if (activity.description) {
                    stats.averageDescriptionLength += activity.description.length;
                }
            });

            if (activities.length > 0) {
                stats.averageDescriptionLength = Math.round(stats.averageDescriptionLength / activities.length);
            }

            return stats;
        }

        // Atajos de teclado
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + N para nueva actividad
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                showSection('insert');
                updateActiveLink(document.querySelector('[data-section="insert"]'));
            }

            // Ctrl/Cmd + H para ir al inicio
            if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
                e.preventDefault();
                showSection('home');
                updateActiveLink(document.querySelector('[data-section="home"]'));
            }

            // Escape para cerrar modal
            if (e.key === 'Escape') {
                closeModal();
            }
        });

        // Cargar datos de ejemplo al iniciar
        window.addEventListener('load', () => {
            loadSampleData();
        });

        // Función global para ver día completo (llamada desde el HTML generado dinámicamente)
        window.viewFullDay = viewFullDay;
