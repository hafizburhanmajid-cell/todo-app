// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const pendingCount = document.getElementById('pendingCount');

// Task Array
let tasks = [];
let currentFilter = 'all';

// Load tasks from Local Storage on page load
function loadTasks() {
  const savedTasks = localStorage.getItem('tasks');
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
    console.log(' Tasks loaded from storage:', tasks);
  } else {
    console.log(' No saved tasks found');
  }
  displayTasks(); // Always call displayTasks() even if no saved tasks
}

// Save tasks to Local Storage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  console.log(' Tasks saved:', tasks);
}

// Add Task
function addTask() {
  const taskText = taskInput.value.trim();
  
  // Validation: Empty task
  if (taskText === '') {
    alert(' Please enter a task!');
    return;
  }

  // Validation: Duplicate task
  if (tasks.some(task => task.text.toLowerCase() === taskText.toLowerCase())) {
    alert(' This task already exists!');
    return;
  }

  // Create new task object
  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false
  };

  tasks.push(newTask);
  console.log(' Task added:', newTask);
  
  taskInput.value = '';
  saveTasks();
  displayTasks();
}

// Display Tasks
function displayTasks() {
  taskList.innerHTML = '';
  
  // Add .trim() to remove extra spaces
  const searchTerm = searchInput.value.toLowerCase().trim();
  console.log(' Search term:', searchTerm);
  console.log(' Current filter:', currentFilter);
  
  // Filter tasks based on current filter
  let filteredTasks = tasks;
  
  if (currentFilter === 'active') {
    filteredTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(task => task.completed);
  }
  
  console.log('After filter:', filteredTasks.length, 'tasks');

  // Search filter
  if (searchTerm) {
    filteredTasks = filteredTasks.filter(task => {
      const match = task.text.toLowerCase().includes(searchTerm);
      console.log(`  Checking "${task.text}" includes "${searchTerm}": ${match}`);
      return match;
    });
  }
  
  console.log('Final filtered tasks:', filteredTasks.length);

  // Show empty message if no tasks found
  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<div class="empty-message">No tasks found</div>';
    updateStats();
    return;
  }

  // Display each task
  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = task.completed ? 'completed' : '';
    
    li.innerHTML = `
      <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
      <span class="task-text">${task.text}</span>
      <div class="task-actions">
        <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    `;

    // Toggle complete on checkbox click
    const checkbox = li.querySelector('.checkbox');
    checkbox.addEventListener('change', () => {
      toggleComplete(task.id);
    });

    taskList.appendChild(li);
  });

  updateStats();
}

// Toggle Task Complete
function toggleComplete(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  console.log(' Task toggled:', id);
  saveTasks();
  displayTasks();
}

// Edit Task
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newText = prompt('Edit task:', task.text);
  
  if (newText && newText.trim() !== '') {
    tasks = tasks.map(t => {
      if (t.id === id) {
        return { ...t, text: newText.trim() };
      }
      return t;
    });
    console.log(' Task edited:', id);
    saveTasks();
    displayTasks();
  }
}

// Delete Task
function deleteTask(id) {
  if (confirm('Are you sure you want to delete this task?')) {
    tasks = tasks.filter(task => task.id !== id);
    console.log('Task deleted:', id);
    saveTasks();
    displayTasks();
  }
}

// Clear Completed Tasks
function clearCompleted() {
  if (confirm('Clear all completed tasks?')) {
    tasks = tasks.filter(task => !task.completed);
    console.log('Completed tasks cleared');
    saveTasks();
    displayTasks();
  }
}

// Delete All Tasks
function deleteAll() {
  if (confirm('Delete ALL tasks? This cannot be undone!')) {
    tasks = [];
    console.log(' All tasks deleted');
    saveTasks();
    displayTasks();
  }
}

// Update Statistics
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;

  totalCount.textContent = total;
  completedCount.textContent = completed;
  pendingCount.textContent = pending;
}

// Event Listeners
addBtn.addEventListener('click', addTask);

// Add task on Enter key press
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addTask();
  }
});

// Search functionality with console log
searchInput.addEventListener('input', () => {
  console.log('Search input changed:', searchInput.value);
  displayTasks();
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    console.log(' Filter changed to:', currentFilter);
    displayTasks();
  });
});

// Clear completed button
clearCompletedBtn.addEventListener('click', clearCompleted);

// Delete all button
deleteAllBtn.addEventListener('click', deleteAll);

// Load tasks when page loads
loadTasks();

// Make tasks accessible in console for debugging
window.tasks = tasks;
console.log(' Tip: Type "tasks" in console to see all tasks');