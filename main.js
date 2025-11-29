// FlowTask - Main JavaScript File
// Sophisticated Task Management Application

class FlowTaskApp {
    constructor() {
        this.tasks = [];
        this.categories = ['work', 'personal', 'health', 'learning'];
        this.currentFilter = 'all';
        this.draggedTask = null;
        this.currentEditingTask = null;
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.initializeEventListeners();
        this.initializeAnimations();
        this.renderTasks();
        this.updateStats();
        this.initializeHeroText();
    }
    
    // Data Management
    loadData() {
        const savedTasks = localStorage.getItem('flowtask_tasks');
        const savedSettings = localStorage.getItem('flowtask_settings');
        
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        } else {
            // Initialize with sample data
            this.tasks = [
                {
                    id: '1',
                    title: 'Review quarterly performance metrics',
                    description: 'Analyze Q4 performance data and prepare summary report',
                    category: 'work',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2024-12-15',
                    createdAt: new Date('2024-12-01'),
                    completedAt: null
                },
                {
                    id: '2',
                    title: 'Plan weekend hiking trip',
                    description: 'Research trails and book accommodation',
                    category: 'personal',
                    priority: 'medium',
                    status: 'todo',
                    dueDate: '2024-12-20',
                    createdAt: new Date('2024-12-02'),
                    completedAt: null
                },
                {
                    id: '3',
                    title: 'Complete JavaScript course module 5',
                    description: 'Finish the advanced functions and closures section',
                    category: 'learning',
                    priority: 'medium',
                    status: 'progress',
                    dueDate: '2024-12-18',
                    createdAt: new Date('2024-12-03'),
                    completedAt: null
                },
                {
                    id: '4',
                    title: 'Morning workout routine',
                    description: '30 minutes cardio and strength training',
                    category: 'health',
                    priority: 'low',
                    status: 'done',
                    dueDate: '2024-12-10',
                    createdAt: new Date('2024-12-04'),
                    completedAt: new Date('2024-12-10')
                },
                {
                    id: '5',
                    title: 'Prepare client presentation',
                    description: 'Create slides for next week\'s meeting',
                    category: 'work',
                    priority: 'high',
                    status: 'progress',
                    dueDate: '2024-12-16',
                    createdAt: new Date('2024-12-05'),
                    completedAt: null
                }
            ];
        }
        
        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
        } else {
            this.settings = {
                theme: 'light',
                animations: true,
                notifications: true,
                autoBackup: true
            };
        }
    }
    
    saveData() {
        localStorage.setItem('flowtask_tasks', JSON.stringify(this.tasks));
        localStorage.setItem('flowtask_settings', JSON.stringify(this.settings));
    }
    
    // Event Listeners
    initializeEventListeners() {
        // Quick add functionality
        const quickAddInput = document.getElementById('quick-add-input');
        const addTaskBtn = document.getElementById('add-task-btn');
        
        if (quickAddInput) {
            quickAddInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addQuickTask();
                }
            });
        }
        
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => this.addQuickTask());
        }
        
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentFilter = e.target.dataset.category;
                this.updateFilterButtons();
                this.renderTasks();
            });
        });
        
        // Modal functionality
        this.initializeModalListeners();
        
        // Drag and drop
        this.initializeDragAndDrop();
    }
    
    initializeModalListeners() {
        const modal = document.getElementById('task-modal');
        const closeBtn = document.getElementById('close-modal');
        const saveBtn = document.getElementById('save-task');
        const deleteBtn = document.getElementById('delete-task');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveTaskFromModal());
        }
        
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => this.deleteTaskFromModal());
        }
        
        // Close modal on outside click
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }
    }
    
    initializeDragAndDrop() {
        const columns = document.querySelectorAll('.drop-zone');
        
        columns.forEach(column => {
            column.addEventListener('dragover', this.handleDragOver.bind(this));
            column.addEventListener('drop', this.handleDrop.bind(this));
            column.addEventListener('dragenter', this.handleDragEnter.bind(this));
            column.addEventListener('dragleave', this.handleDragLeave.bind(this));
        });
    }
    
    // Task Management
    addQuickTask() {
        const input = document.getElementById('quick-add-input');
        const text = input.value.trim();
        
        if (!text) return;
        
        const parsedTask = this.parseQuickTask(text);
        const newTask = {
            id: Date.now().toString(),
            title: parsedTask.title,
            description: '',
            category: parsedTask.category || 'personal',
            priority: parsedTask.priority || 'medium',
            status: 'todo',
            dueDate: parsedTask.dueDate || null,
            createdAt: new Date(),
            completedAt: null
        };
        
        this.tasks.unshift(newTask);
        this.saveData();
        this.renderTasks();
        this.updateStats();
        
        // Clear input with animation
        anime({
            targets: input,
            scale: [1, 0.98, 1],
            duration: 200,
            easing: 'easeInOutQuad',
            complete: () => {
                input.value = '';
            }
        });
        
        // Animate new task card
        setTimeout(() => {
            const newCard = document.querySelector(`[data-task-id="${newTask.id}"]`);
            if (newCard) {
                anime({
                    targets: newCard,
                    scale: [0.8, 1],
                    opacity: [0, 1],
                    duration: 300,
                    easing: 'easeOutBack'
                });
            }
        }, 100);
    }
    
    parseQuickTask(text) {
        const result = { title: text };
        
        // Parse category (#work, #personal, etc.)
        const categoryMatch = text.match(/#(\w+)/);
        if (categoryMatch) {
            result.category = categoryMatch[1];
            result.title = text.replace(/#\w+/g, '').trim();
        }
        
        // Parse priority (@high, @medium, @low)
        const priorityMatch = text.match(/@(high|medium|low)/i);
        if (priorityMatch) {
            result.priority = priorityMatch[1].toLowerCase();
            result.title = text.replace(/@\w+/g, '').trim();
        }
        
        // Parse due date (by Friday, by tomorrow, etc.)
        const dueDateMatch = text.match(/by\s+(\w+)/i);
        if (dueDateMatch) {
            const dateStr = dueDateMatch[1];
            const dueDate = this.parseNaturalDate(dateStr);
            if (dueDate) {
                result.dueDate = dueDate.toISOString().split('T')[0];
            }
            result.title = text.replace(/by\s+\w+/gi, '').trim();
        }
        
        return result;
    }
    
    parseNaturalDate(dateStr) {
        const today = new Date();
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        
        if (dateStr.toLowerCase() === 'tomorrow') {
            return new Date(today.getTime() + 24 * 60 * 60 * 1000);
        }
        
        if (dateStr.toLowerCase() === 'today') {
            return today;
        }
        
        const dayIndex = days.indexOf(dateStr.toLowerCase());
        if (dayIndex !== -1) {
            const result = new Date(today);
            const currentDay = today.getDay();
            const daysUntilTarget = (dayIndex - currentDay + 7) % 7;
            result.setDate(today.getDate() + (daysUntilTarget === 0 ? 7 : daysUntilTarget));
            return result;
        }
        
        return null;
    }
    
    // Task Rendering
    renderTasks() {
        const todoColumn = document.getElementById('todo-column');
        const progressColumn = document.getElementById('progress-column');
        const doneColumn = document.getElementById('done-column');
        
        if (!todoColumn || !progressColumn || !doneColumn) return;
        
        // Clear columns
        todoColumn.innerHTML = '';
        progressColumn.innerHTML = '';
        doneColumn.innerHTML = '';
        
        // Filter tasks
        const filteredTasks = this.currentFilter === 'all' 
            ? this.tasks 
            : this.tasks.filter(task => task.category === this.currentFilter);
        
        // Render tasks in appropriate columns
        filteredTasks.forEach(task => {
            const taskCard = this.createTaskCard(task);
            
            switch (task.status) {
                case 'todo':
                    todoColumn.appendChild(taskCard);
                    break;
                case 'progress':
                    progressColumn.appendChild(taskCard);
                    break;
                case 'done':
                    doneColumn.appendChild(taskCard);
                    break;
            }
        });
        
        this.updateColumnCounts();
    }
    
    createTaskCard(task) {
        const card = document.createElement('div');
        card.className = `task-card priority-${task.priority}`;
        card.draggable = true;
        card.dataset.taskId = task.id;
        
        const priorityColors = {
            high: '#FC8181',
            medium: '#F6AD55',
            low: '#68D391'
        };
        
        const categoryIcons = {
            work: '💼',
            personal: '🏠',
            health: '🏃',
            learning: '📚'
        };
        
        const dueDateText = task.dueDate ? this.formatDueDate(task.dueDate) : '';
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
        
        card.innerHTML = `
            <div class="flex items-start justify-between mb-2">
                <h4 class="font-medium text-gray-800 text-sm leading-tight flex-1 mr-2">${task.title}</h4>
                <div class="flex items-center space-x-1">
                    <span class="text-xs">${categoryIcons[task.category] || '📋'}</span>
                    <div class="w-2 h-2 rounded-full" style="background-color: ${priorityColors[task.priority]}"></div>
                </div>
            </div>
            ${task.description ? `<p class="text-xs text-gray-600 mb-2 line-clamp-2">${task.description}</p>` : ''}
            ${dueDateText ? `
                <div class="text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-500'}">
                    ${dueDateText}
                </div>
            ` : ''}
            <div class="flex justify-between items-center mt-3">
                <span class="text-xs text-gray-400 font-mono">${task.priority.toUpperCase()}</span>
                <div class="flex space-x-1">
                    ${task.status !== 'done' ? `
                        <button class="complete-btn text-green-500 hover:text-green-700 p-1" title="Complete">
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </button>
                    ` : ''}
                    <button class="edit-btn text-gray-400 hover:text-gray-600 p-1" title="Edit">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners
        const completeBtn = card.querySelector('.complete-btn');
        const editBtn = card.querySelector('.edit-btn');
        
        if (completeBtn) {
            completeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.completeTask(task.id);
            });
        }
        
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openEditModal(task.id);
            });
        }
        
        // Drag and drop
        card.addEventListener('dragstart', (e) => {
            this.draggedTask = task;
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
        });
        
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            this.draggedTask = null;
        });
        
        return card;
    }
    
    formatDueDate(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        const diffTime = date - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Due today';
        if (diffDays === 1) return 'Due tomorrow';
        if (diffDays === -1) return 'Due yesterday';
        if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
        if (diffDays <= 7) return `Due in ${diffDays} days`;
        
        return `Due ${date.toLocaleDateString()}`;
    }
    
    // Task Operations
    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        task.status = 'done';
        task.completedAt = new Date();
        
        // Animate completion
        const card = document.querySelector(`[data-task-id="${taskId}"]`);
        if (card) {
            anime({
                targets: card,
                scale: [1, 1.05, 1],
                backgroundColor: ['#FEFEFE', '#F0FFF4', '#FEFEFE'],
                duration: 600,
                easing: 'easeInOutQuad',
                complete: () => {
                    this.saveData();
                    this.renderTasks();
                    this.updateStats();
                    this.showCompletionCelebration();
                }
            });
        }
    }
    
    showCompletionCelebration() {
        // Create celebration particles
        const celebration = document.createElement('div');
        celebration.className = 'fixed inset-0 pointer-events-none z-50';
        celebration.innerHTML = `
            <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div class="text-4xl">🎉</div>
            </div>
        `;
        document.body.appendChild(celebration);
        
        anime({
            targets: celebration.querySelector('div'),
            scale: [0, 1.5, 0],
            opacity: [0, 1, 0],
            duration: 1000,
            easing: 'easeInOutBack',
            complete: () => {
                document.body.removeChild(celebration);
            }
        });
    }
    
    openEditModal(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        this.currentEditingTask = task;
        const modal = document.getElementById('task-modal');
        
        // Populate modal fields
        document.getElementById('modal-title').value = task.title;
        document.getElementById('modal-description').value = task.description || '';
        document.getElementById('modal-priority').value = task.priority;
        document.getElementById('modal-category').value = task.category;
        document.getElementById('modal-due-date').value = task.dueDate || '';
        
        // Show modal
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';
        
        // Focus on title input
        setTimeout(() => {
            document.getElementById('modal-title').focus();
        }, 100);
    }
    
    closeModal() {
        const modal = document.getElementById('task-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = 'auto';
        this.currentEditingTask = null;
    }
    
    saveTaskFromModal() {
        if (!this.currentEditingTask) return;
        
        const task = this.currentEditingTask;
        task.title = document.getElementById('modal-title').value.trim();
        task.description = document.getElementById('modal-description').value.trim();
        task.priority = document.getElementById('modal-priority').value;
        task.category = document.getElementById('modal-category').value;
        task.dueDate = document.getElementById('modal-due-date').value || null;
        
        if (!task.title) {
            alert('Task title is required');
            return;
        }
        
        this.saveData();
        this.renderTasks();
        this.updateStats();
        this.closeModal();
        
        // Show success feedback
        this.showToast('Task updated successfully');
    }
    
    deleteTaskFromModal() {
        if (!this.currentEditingTask) return;
        
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== this.currentEditingTask.id);
            this.saveData();
            this.renderTasks();
            this.updateStats();
            this.closeModal();
            this.showToast('Task deleted');
        }
    }
    
    // Drag and Drop
    handleDragOver(e) {
        e.preventDefault();
    }
    
    handleDragEnter(e) {
        e.preventDefault();
        e.target.classList.add('drag-over');
    }
    
    handleDragLeave(e) {
        if (!e.target.contains(e.relatedTarget)) {
            e.target.classList.remove('drag-over');
        }
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.target.classList.remove('drag-over');
        
        if (!this.draggedTask) return;
        
        const targetColumn = e.target.closest('.drop-zone');
        if (!targetColumn) return;
        
        const newStatus = targetColumn.id.replace('-column', '');
        
        if (this.draggedTask.status !== newStatus) {
            this.draggedTask.status = newStatus;
            if (newStatus === 'done' && !this.draggedTask.completedAt) {
                this.draggedTask.completedAt = new Date();
            } else if (newStatus !== 'done') {
                this.draggedTask.completedAt = null;
            }
            
            this.saveData();
            this.renderTasks();
            this.updateStats();
        }
    }
    
    // Statistics and UI Updates
    updateStats() {
        const completedTasks = this.tasks.filter(t => t.status === 'done');
        const totalTasks = this.tasks.length;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;
        
        // Update progress circle
        const progressCircle = document.getElementById('progress-circle');
        const progressText = document.getElementById('progress-text');
        const completedCount = document.getElementById('completed-count');
        const totalCount = document.getElementById('total-count');
        
        if (progressCircle && progressText) {
            const circumference = 2 * Math.PI * 40; // radius = 40
            const offset = circumference - (completionRate / 100) * circumference;
            
            anime({
                targets: progressCircle,
                strokeDashoffset: offset,
                duration: 1000,
                easing: 'easeOutQuart'
            });
            
            progressText.textContent = `${completionRate}%`;
        }
        
        if (completedCount && totalCount) {
            completedCount.textContent = completedTasks.length;
            totalCount.textContent = totalTasks;
        }
        
        // Update category counts
        this.categories.forEach(category => {
            const categoryTasks = this.tasks.filter(t => t.category === category);
            const countElement = document.getElementById(`count-${category}`);
            if (countElement) {
                countElement.textContent = categoryTasks.length;
            }
        });
        
        // Update quick stats
        const highPriorityCount = document.getElementById('high-priority-count');
        const dueTodayCount = document.getElementById('due-today-count');
        
        if (highPriorityCount) {
            const highPriorityTasks = this.tasks.filter(t => t.priority === 'high' && t.status !== 'done');
            highPriorityCount.textContent = highPriorityTasks.length;
        }
        
        if (dueTodayCount) {
            const today = new Date().toISOString().split('T')[0];
            const dueTodayTasks = this.tasks.filter(t => t.dueDate === today && t.status !== 'done');
            dueTodayCount.textContent = dueTodayTasks.length;
        }
    }
    
    updateColumnCounts() {
        const todoCount = document.getElementById('todo-count');
        const progressCount = document.getElementById('progress-count');
        const doneCount = document.getElementById('done-count');
        
        if (todoCount) {
            const count = this.tasks.filter(t => t.status === 'todo').length;
            todoCount.textContent = count;
        }
        
        if (progressCount) {
            const count = this.tasks.filter(t => t.status === 'progress').length;
            progressCount.textContent = count;
        }
        
        if (doneCount) {
            const count = this.tasks.filter(t => t.status === 'done').length;
            doneCount.textContent = count;
        }
    }
    
    updateFilterButtons() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            if (btn.dataset.category === this.currentFilter) {
                btn.classList.add('bg-gray-100', 'font-medium');
            } else {
                btn.classList.remove('bg-gray-100', 'font-medium');
            }
        });
    }
    
    // Animations
    initializeAnimations() {
        // Animate stats cards on load
        const statsCards = document.querySelectorAll('.stats-card');
        if (statsCards.length > 0) {
            anime({
                targets: statsCards,
                translateY: [20, 0],
                opacity: [0, 1],
                delay: anime.stagger(100),
                duration: 600,
                easing: 'easeOutQuart'
            });
        }
        
        // Animate task cards
        const taskCards = document.querySelectorAll('.task-card');
        if (taskCards.length > 0) {
            anime({
                targets: taskCards,
                scale: [0.9, 1],
                opacity: [0, 1],
                delay: anime.stagger(50),
                duration: 400,
                easing: 'easeOutBack'
            });
        }
    }
    
    initializeHeroText() {
        const heroTextElement = document.getElementById('hero-text');
        if (heroTextElement && typeof Typed !== 'undefined') {
            new Typed('#hero-text', {
                strings: [
                    'Organize Your Flow',
                    'Master Your Tasks',
                    'Boost Productivity',
                    'Achieve Your Goals'
                ],
                typeSpeed: 80,
                backSpeed: 50,
                backDelay: 2000,
                loop: true,
                showCursor: true,
                cursorChar: '|'
            });
        }
    }
    
    // Utility Functions
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `fixed top-20 right-4 z-50 px-4 py-2 rounded-lg text-white font-medium ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        anime({
            targets: toast,
            translateX: [100, 0],
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart',
            complete: () => {
                setTimeout(() => {
                    anime({
                        targets: toast,
                        translateX: [0, 100],
                        opacity: [1, 0],
                        duration: 300,
                        easing: 'easeInQuart',
                        complete: () => {
                            document.body.removeChild(toast);
                        }
                    });
                }, 3000);
            }
        });
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.flowTaskApp = new FlowTaskApp();
    
    // Add scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for scroll animations
    const animatedElements = document.querySelectorAll('.stats-card, .category-card, .settings-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FlowTaskApp;
}