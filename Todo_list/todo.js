// DOM Elements
const taskInput = document.getElementById('taskInput');
const priorityInput = document.getElementById('priorityInput');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Initialize
function init() {
    renderTasks();
    updateTaskCount();
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
}

// Add Task
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Please enter a task!');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        priority: priorityInput.value,
        dueDate: dateInput.value,
        completed: false
    };

    tasks.push(newTask);
    saveAndRender();
    
    // Reset inputs
    taskInput.value = '';
    dateInput.value = '';
    priorityInput.value = 'medium';
}

// Toggle Completion Status
function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveAndRender();
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

// Clear Completed Tasks
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveAndRender();
}

// Filter Logic
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderTasks();
    });
});

// Event Delegation for dynamically created elements (Fixes VS Code linter warnings)
taskList.addEventListener('click', (e) => {
    // Handle Delete Button Click
    if (e.target.classList.contains('delete-btn')) {
        const id = Number(e.target.getAttribute('data-id'));
        deleteTask(id);
    }
});

taskList.addEventListener('change', (e) => {
    // Handle Checkbox Change
    if (e.target.classList.contains('checkbox')) {
        const id = Number(e.target.getAttribute('data-id'));
        toggleTask(id);
    }
});

// Render Tasks to DOM
function renderTasks() {
    taskList.innerHTML = '';
    
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const dateDisplay = task.dueDate ? `📅 ${task.dueDate}` : '';
        
        // Clean HTML without inline onclick/onchange handlers
        li.innerHTML = `
            <input type="checkbox" class="checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
            <div class="task-details">
                <span class="task-text">${task.text}</span>
                <div class="task-meta">
                    <span class="priority-tag priority-${task.priority}">${task.priority}</span>
                    <span class="due-date">${dateDisplay}</span>
                </div>
            </div>
            <button class="delete-btn" data-id="${task.id}">✖</button>
        `;
        taskList.appendChild(li);
    });
    
    updateTaskCount();
}

// Update Remaining Task Count
function updateTaskCount() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} remaining`;
}

// Save to LocalStorage and Re-render
function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

// Event Listeners
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// Boot the app
init();