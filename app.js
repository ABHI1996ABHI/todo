/**
 * TaskFlow — Pure JavaScript Todo Application
 * This code demonstrates standard DOM manipulation, LocalStorage integration,
 * event handling, filtering, animations, and clean state management.
 * Upgraded Features: Categories/Tags, Sub-tasks, Drag & Drop Reordering.
 */

// State Object to manage application state globally
const state = {
    todos: [],
    currentFilter: 'all' // Can be 'all', 'active', or 'completed'
};

// Global reference for dragging
let draggedItemId = null;

// DOM Elements Cache
const DOM = {
    form: document.getElementById('todo-form'),
    input: document.getElementById('todo-input'),
    categoryInput: document.getElementById('category-input'),
    list: document.getElementById('todo-list'),
    emptyState: document.getElementById('empty-state'),
    totalCount: document.getElementById('total-count'),
    activeCount: document.getElementById('active-count'),
    completedCount: document.getElementById('completed-count'),
    itemsLeft: document.getElementById('items-left'),
    clearCompletedBtn: document.getElementById('clear-completed-btn'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    toastContainer: document.getElementById('toast-container')
};

// Initialize Application
function init() {
    loadTodos();
    setupEventListeners();
    render();
    showToast('Welcome back to TaskFlow!', 'info');
}

// 1. Data Layer: Load & Save from LocalStorage
function loadTodos() {
    try {
        const stored = localStorage.getItem('taskflow_todos');
        const loaded = stored ? JSON.parse(stored) : [];
        // Data Migration Layer: Ensures legacy tasks have the correct properties
        state.todos = loaded.map(todo => ({
            id: todo.id,
            text: todo.text,
            completed: todo.completed || false,
            createdAt: todo.createdAt || new Date().toISOString(),
            category: todo.category || 'Personal',
            subtasks: todo.subtasks || []
        }));
    } catch (e) {
        console.error('Failed to load tasks from local storage', e);
        state.todos = [];
    }
}

function saveTodos() {
    try {
        localStorage.setItem('taskflow_todos', JSON.stringify(state.todos));
    } catch (e) {
        console.error('Failed to save tasks to local storage', e);
    }
}

// 2. State Mutators (Functions that modify our data)
function addTodo(text) {
    const todoText = text.trim();
    if (!todoText) return;

    const category = DOM.categoryInput ? DOM.categoryInput.value : 'Personal';

    const newTodo = {
        id: Date.now().toString(),
        text: todoText,
        completed: false,
        createdAt: new Date().toISOString(),
        category: category,
        subtasks: []
    };

    state.todos.unshift(newTodo); // Add to the top of the list
    saveTodos();
    render();
    showToast(`Task added in #${category}`, 'success');
}

function toggleTodo(id) {
    state.todos = state.todos.map(todo => {
        if (todo.id === id) {
            const completed = !todo.completed;
            showToast(
                completed ? 'Task completed! Keep it up!' : 'Task set to active',
                completed ? 'success' : 'info'
            );
            return { ...todo, completed };
        }
        return todo;
    });
    saveTodos();
    render();
}

function deleteTodo(id) {
    // Find the todo item element in the DOM to apply a removal animation
    const itemElement = document.querySelector(`[data-id="${id}"]`);
    if (itemElement) {
        itemElement.classList.add('removing');
        // Wait for CSS slide out transition to complete before updating state & DOM
        itemElement.addEventListener('transitionend', () => {
            state.todos = state.todos.filter(todo => todo.id !== id);
            saveTodos();
            render();
            showToast('Task deleted', 'error');
        }, { once: true });
    } else {
        state.todos = state.todos.filter(todo => todo.id !== id);
        saveTodos();
        render();
    }
}

function updateTodoText(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
        deleteTodo(id);
        return;
    }

    state.todos = state.todos.map(todo => {
        if (todo.id === id) {
            if (todo.text !== trimmed) {
                showToast('Task updated', 'info');
            }
            return { ...todo, text: trimmed };
        }
        return todo;
    });
    saveTodos();
    render();
}

function clearCompleted() {
    const initialLength = state.todos.length;
    state.todos = state.todos.filter(todo => !todo.completed);
    const deletedCount = initialLength - state.todos.length;
    
    if (deletedCount > 0) {
        saveTodos();
        render();
        showToast(`Cleared ${deletedCount} completed task(s)`, 'info');
    }
}

function changeFilter(newFilter) {
    state.currentFilter = newFilter;
    
    // Update active UI classes on tabs
    DOM.filterBtns.forEach(btn => {
        if (btn.getAttribute('data-filter') === newFilter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    render();
}

// Sub-task State Mutators
function addSubtask(todoId, text) {
    const subtaskText = text.trim();
    if (!subtaskText) return;

    state.todos = state.todos.map(todo => {
        if (todo.id === todoId) {
            const newSubtask = {
                id: Date.now().toString(),
                text: subtaskText,
                completed: false
            };
            return {
                ...todo,
                subtasks: [...todo.subtasks, newSubtask]
            };
        }
        return todo;
    });

    saveTodos();
    render();
    showToast('Sub-task added', 'success');
}

function toggleSubtask(todoId, subtaskId) {
    state.todos = state.todos.map(todo => {
        if (todo.id === todoId) {
            const updatedSubtasks = todo.subtasks.map(sub => {
                if (sub.id === subtaskId) {
                    return { ...sub, completed: !sub.completed };
                }
                return sub;
            });
            return { ...todo, subtasks: updatedSubtasks };
        }
        return todo;
    });

    saveTodos();
    render();
}

function deleteSubtask(todoId, subtaskId) {
    state.todos = state.todos.map(todo => {
        if (todo.id === todoId) {
            const filtered = todo.subtasks.filter(sub => sub.id !== subtaskId);
            return { ...todo, subtasks: filtered };
        }
        return todo;
    });

    saveTodos();
    render();
    showToast('Sub-task deleted', 'error');
}

// 3. UI Rendering Engine
function render() {
    // Filter the todos based on current tab selection
    const filteredTodos = state.todos.filter(todo => {
        if (state.currentFilter === 'active') return !todo.completed;
        if (state.currentFilter === 'completed') return todo.completed;
        return true; // 'all'
    });

    // Toggle Empty State Visibility
    if (filteredTodos.length === 0) {
        DOM.list.innerHTML = '';
        DOM.emptyState.style.display = 'flex';
        
        // Custom message for filtered empty states
        if (state.currentFilter === 'active') {
            DOM.emptyState.querySelector('.empty-title').textContent = 'No active tasks';
            DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Enjoy your free time!';
        } else if (state.currentFilter === 'completed') {
            DOM.emptyState.querySelector('.empty-title').textContent = 'No completed tasks';
            DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Get to work and complete a task!';
        } else {
            DOM.emptyState.querySelector('.empty-title').textContent = 'No tasks yet';
            DOM.emptyState.querySelector('.empty-subtitle').textContent = 'Add your first task above to get started!';
        }
    } else {
        DOM.emptyState.style.display = 'none';
        
        // Build the Todo items efficiently inside a document fragment
        const fragment = document.createDocumentFragment();
        
        filteredTodos.forEach(todo => {
            const li = createTodoItemElement(todo);
            fragment.appendChild(li);
        });

        // Update DOM in a single write operation
        DOM.list.innerHTML = '';
        DOM.list.appendChild(fragment);
    }

    // Update Counter Stats
    updateStats();
}

function createTodoItemElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', todo.id);
    li.setAttribute('role', 'listitem');

    // Drag & Drop Setup (Only enabled when filter is 'all')
    if (state.currentFilter === 'all') {
        li.setAttribute('draggable', 'true');
        li.addEventListener('dragstart', handleDragStart);
        li.addEventListener('dragover', handleDragOver);
        li.addEventListener('dragleave', handleDragLeave);
        li.addEventListener('drop', handleDrop);
        li.addEventListener('dragend', handleDragEnd);
    }

    // Main task layout row
    const mainRow = document.createElement('div');
    mainRow.className = 'todo-main-row';

    // Left wrap container (checkbox + text + category tag badge)
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'todo-content-wrapper';

    // Checkbox input
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.ariaLabel = `Mark "${todo.text}" as completed`;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Todo text display element
    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;
    textSpan.addEventListener('dblclick', () => startEditing(li, todo));

    // Category badge
    const badge = document.createElement('span');
    badge.className = `category-badge badge-${todo.category.toLowerCase()}`;
    badge.textContent = todo.category;

    contentWrapper.appendChild(checkbox);
    contentWrapper.appendChild(textSpan);
    contentWrapper.appendChild(badge);

    // Right action buttons container
    const actionsWrapper = document.createElement('div');
    actionsWrapper.className = 'todo-actions';

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'todo-btn edit-btn';
    editBtn.innerHTML = '✏️';
    editBtn.title = 'Edit Task';
    editBtn.ariaLabel = `Edit "${todo.text}"`;
    editBtn.addEventListener('click', () => startEditing(li, todo));

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-btn delete-btn';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.title = 'Delete Task';
    deleteBtn.ariaLabel = `Delete "${todo.text}"`;
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    actionsWrapper.appendChild(editBtn);
    actionsWrapper.appendChild(deleteBtn);

    mainRow.appendChild(contentWrapper);
    mainRow.appendChild(actionsWrapper);
    li.appendChild(mainRow);

    // Sub-tasks list rendering
    const subtasksContainer = document.createElement('div');
    subtasksContainer.className = 'todo-subtasks-container';

    if (todo.subtasks && todo.subtasks.length > 0) {
        const totalSub = todo.subtasks.length;
        const completedSub = todo.subtasks.filter(s => s.completed).length;
        const pct = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0;

        // Progress Bar
        const progressWrapper = document.createElement('div');
        progressWrapper.className = 'subtask-progress-wrapper';
        progressWrapper.innerHTML = `
            <span>Progress: ${completedSub}/${totalSub} (${pct}%)</span>
            <div class="subtask-progress-bar-bg">
                <div class="subtask-progress-bar-fill" style="width: ${pct}%"></div>
            </div>
        `;
        subtasksContainer.appendChild(progressWrapper);

        // Subtask items list
        const subtaskList = document.createElement('ul');
        subtaskList.className = 'subtask-list';

        todo.subtasks.forEach(sub => {
            const subLi = document.createElement('li');
            subLi.className = `subtask-item ${sub.completed ? 'completed' : ''}`;

            const subCheckbox = document.createElement('input');
            subCheckbox.type = 'checkbox';
            subCheckbox.className = 'subtask-checkbox';
            subCheckbox.checked = sub.completed;
            subCheckbox.addEventListener('change', () => toggleSubtask(todo.id, sub.id));

            const subText = document.createElement('span');
            subText.className = 'subtask-text';
            subText.textContent = sub.text;

            const subDeleteBtn = document.createElement('button');
            subDeleteBtn.className = 'delete-subtask-btn';
            subDeleteBtn.innerHTML = '✕';
            subDeleteBtn.title = 'Delete Subtask';
            subDeleteBtn.addEventListener('click', () => deleteSubtask(todo.id, sub.id));

            subLi.appendChild(subCheckbox);
            subLi.appendChild(subText);
            subLi.appendChild(subDeleteBtn);
            subtaskList.appendChild(subLi);
        });

        subtasksContainer.appendChild(subtaskList);
    }

    // Inline input form for adding subtasks
    const subtaskForm = document.createElement('form');
    subtaskForm.className = 'subtask-form';
    
    const subInput = document.createElement('input');
    subInput.type = 'text';
    subInput.placeholder = 'Add sub-task...';
    subInput.className = 'subtask-input';

    const subAddBtn = document.createElement('button');
    subAddBtn.type = 'submit';
    subAddBtn.className = 'subtask-add-btn';
    subAddBtn.textContent = 'Add';

    subtaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = subInput.value;
        if (value.trim()) {
            addSubtask(todo.id, value);
            subInput.value = '';
        }
    });

    subtaskForm.appendChild(subInput);
    subtaskForm.appendChild(subAddBtn);
    subtasksContainer.appendChild(subtaskForm);

    li.appendChild(subtasksContainer);

    return li;
}

// In-place Editing Logic
function startEditing(itemElement, todo) {
    if (itemElement.classList.contains('editing')) return;
    
    itemElement.classList.add('editing');
    
    // Find text span within main-row content wrapper
    const contentWrapper = itemElement.querySelector('.todo-content-wrapper');
    const textSpan = itemElement.querySelector('.todo-text');
    const badgeSpan = itemElement.querySelector('.category-badge');
    
    // Create inline input
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = todo.text;
    
    // Hide text and badge during edit
    contentWrapper.replaceChild(editInput, textSpan);
    if (badgeSpan) badgeSpan.style.display = 'none';
    editInput.focus();
    
    // Save changes when user presses Enter or clicks outside (blur)
    const finishEditing = () => {
        if (!itemElement.classList.contains('editing')) return;
        itemElement.classList.remove('editing');
        if (badgeSpan) badgeSpan.style.display = '';
        updateTodoText(todo.id, editInput.value);
    };

    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            finishEditing();
        } else if (e.key === 'Escape') {
            // Revert changes on Escape key press
            itemElement.classList.remove('editing');
            render();
        }
    });

    editInput.addEventListener('blur', finishEditing);
}

// Drag and Drop native handlers
function handleDragStart(e) {
    draggedItemId = this.getAttribute('data-id');
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggedItemId);
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    this.classList.add('drag-over');
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const targetId = this.getAttribute('data-id');
    if (draggedItemId === targetId) return;

    // Retrieve indices of items to swap
    const draggedIndex = state.todos.findIndex(item => item.id === draggedItemId);
    const targetIndex = state.todos.findIndex(item => item.id === targetId);

    if (draggedIndex !== -1 && targetIndex !== -1) {
        // Shift item in state array
        const [draggedItem] = state.todos.splice(draggedIndex, 1);
        state.todos.splice(targetIndex, 0, draggedItem);
        
        saveTodos();
        render();
        showToast('Tasks reordered', 'info');
    }
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    // Sanity cleanup of drag classes on all list items
    document.querySelectorAll('.todo-item').forEach(item => {
        item.classList.remove('drag-over');
    });
}

// Stats counter logic
function updateStats() {
    const total = state.todos.length;
    const active = state.todos.filter(todo => !todo.completed).length;
    const completed = total - active;

    // Update numbers
    DOM.totalCount.textContent = total;
    DOM.activeCount.textContent = active;
    DOM.completedCount.textContent = completed;
    DOM.itemsLeft.textContent = `${active} item${active === 1 ? '' : 's'} left`;

    // Visual highlights based on whether there's something to display/interact
    DOM.clearCompletedBtn.style.visibility = completed > 0 ? 'visible' : 'hidden';
}

// 4. Utility Toast Notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✨';
    if (type === 'error') icon = '🗑️';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    DOM.toastContainer.appendChild(toast);

    // Auto-remove toast from DOM after completion animation finishes
    toast.addEventListener('animationend', (e) => {
        if (e.animationName === 'toastOut') {
            toast.remove();
        }
    });
}

// 5. DOM Event Listeners Setup
function setupEventListeners() {
    // Add new task on Form submit
    DOM.form.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = DOM.input.value;
        if (value.trim()) {
            addTodo(value);
            DOM.input.value = '';
        }
    });

    // Clear completed button click
    DOM.clearCompletedBtn.addEventListener('click', clearCompleted);

    // Tab buttons event listeners
    DOM.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            changeFilter(filter);
        });
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
// Run right away if DOM is already parsed
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    init();
}
