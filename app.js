const app = {
    tasks: [],
    
    init() {
        this.loadFromStorage();
        setupEventListeners();
        renderTasks();
    },
    
    loadFromStorage() {
        const stored = localStorage.getItem('tasks');
        this.tasks = stored ? JSON.parse(stored) : [];
    },
    
    saveToStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    },
    
    addTask(text) {
        const trimmedText = text.trim();
        if (trimmedText.length === 0) {
            console.warn('Cannot add empty task');
            return false;
        }
        
        const newTask = {
            id: Date.now(),
            text: trimmedText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(newTask);
        this.saveToStorage();
        return true;
    },
    
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveToStorage();
    },
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveToStorage();
        }
    }
};

function renderTasks() {
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    
    todoList.innerHTML = '';
    
    if (app.tasks.length === 0) {
        emptyState.classList.add('visible');
        return;
    } else {
        emptyState.classList.remove('visible');
    }
    
    app.tasks.forEach(task => {
        const listItem = createTaskElement(task);
        todoList.appendChild(listItem);
    });
}

function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    li.id = `task-${task.id}`;
    
    li.innerHTML = `
        <div class="todo-item-content">
            <span class="todo-text">${escapeHtml(task.text)}</span>
        </div>
        <button 
            class="delete-btn" 
            data-task-id="${task.id}"
            aria-label="Delete task"
            title="Delete task"
        >
            ❌
        </button>
    `;
    
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
        app.deleteTask(task.id);
        renderTasks();
    });
    
    const taskContent = li.querySelector('.todo-item-content');
    taskContent.style.cursor = 'pointer';
    taskContent.addEventListener('click', () => {
        app.toggleTask(task.id);
        renderTasks();
    });
    
    return li;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setupEventListeners() {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    
    addBtn.addEventListener('click', handleAddTask);
    
    taskInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleAddTask();
        }
    });
}

function handleAddTask() {
    const taskInput = document.getElementById('task-input');
    const taskText = taskInput.value;
    
    if (app.addTask(taskText)) {
        taskInput.value = '';
        taskInput.focus();
        
        renderTasks();
    } else {
        taskInput.style.borderColor = '#ef4444';
        setTimeout(() => {
            taskInput.style.borderColor = '';
        }, 500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    app.init();
    console.log('To-Do List Application initialized');
});
