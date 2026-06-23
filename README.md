# ✦ TaskFlow — High-Performance Vanilla JS Task Manager

[![Language: JS](https://img.shields.io/badge/Language-JavaScript_ES6+-yellow.svg?style=for-the-badge&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Styling: CSS3](https://img.shields.io/badge/Styling-CSS3_Glassmorphism-blue.svg?style=for-the-badge&logo=css3)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![Build Tool: Vite](https://img.shields.io/badge/Build_Tool-Vite_5-646CFF.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**TaskFlow** is a modern, high-performance task management application built entirely with **pure HTML5, CSS3 variables, and vanilla JavaScript (ES6+)**. 

Designed to demonstrate solid software engineering practices in client-side web applications, it bypasses complex heavy framework layers to achieve near-instantaneous page loads, zero runtime bundle bloat, and optimized render cycles.

---

## 📸 Demo Preview

| Desktop & Mobile Glassmorphism UI | Responsive Interaction |
| --- | --- |
| ![TaskFlow Main Interface](https://raw.githubusercontent.com/abhishekrawat-git/todo/main/assets/preview.png) *(Placeholder for your preview screenshot)* | Features real-time state synchronization, interactive toast alerts, custom filter tabs, and responsive dark-mode variables. |

---

## 🌟 Key Features

* **State-Driven Architecture**: Designed around a single source of truth; state updates automatically trigger rendering cycles.
* **Persistent Storage**: Integrates with the browser's `localStorage` API to serialize, preserve, and restore task items.
* **In-Place Inline Editing**: Double-click any task content or click the edit icon to initiate an in-place input replacement, complete with blur/escape fallback states.
* **Real-time Counter Metrics**: Dynamically calculated summary cards showcasing *Total*, *Active*, and *Completed* tasks.
* **Interactive Animations**: Micro-animations for task insertions, slide-out task deletions, check transitions, and spring-based toast notifications.
* **Responsive Mobile-First UX**: Fully optimized grid structure adapting fluidly to mobile viewports, tablets, and high-DPI desktop screens.

---

## 🛠️ Tech Stack & Architecture

### Front-End Foundations
- **HTML5**: Structured semantic outline with explicit ARIA accessibility tags (`role="list"`, `role="listitem"`, `aria-live`).
- **CSS3 Grid & Flexbox**: Clean layout separation without heavy styling frameworks (like Bootstrap or Tailwind).
- **Vanilla JS (ES6+)**: Module-ready clean JavaScript implementing structural DOM cache strategies and event handlers.



## 📂 Project Architecture

```text
├── index.html       # Semantic DOM nodes & Accessibility structure
├── style.css        # Custom CSS variables, Glassmorphism, animations, & media queries
├── app.js           # Core JS controller: state management, event listeners, & render pipeline
├── package.json     # Node script configuration with Vite development server
└── README.md        # Technical project summary and overview
```

---

## ⚙️ Local Development Setup

To run TaskFlow locally, you can serve the static files using **Vite** for an optimal developer experience.

### Prerequisites
- [Node.js](https://nodejs.org/) installed (v16+ recommended).

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/taskflow.git
   cd taskflow
   ```

2. **Install local development dependencies:**
   ```bash
   npm install
   ```

3. **Spin up the hot-reload Vite server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Open the address outputted by the console (typically `http://localhost:5173`).

---

## 💡 Developer Deep Dive: Implementation Highlights

### Efficient Off-Screen DOM Construction
To keep UI updates lightning-fast, TaskFlow builds the list elements in memory inside a temporary document fragment. This prevents the browser from repeatedly recalculating the layout (reflows) for every single item added:
```javascript
const fragment = document.createDocumentFragment();

filteredTodos.forEach(todo => {
    const li = createTodoItemElement(todo);
    fragment.appendChild(li); // Batches elements in memory
});

DOM.list.innerHTML = '';
DOM.list.appendChild(fragment); // Triggers only 1 repaint/reflow
```

### Animation-State Synchronization
Rather than instantly removing an item from the HTML structure, TaskFlow orchestrates CSS keyframe rules with JS events:
```javascript
// 1. Add CSS class that triggers slide-out transition
itemElement.classList.add('removing');

// 2. Safely purge state and repaint only after transition is finished
itemElement.addEventListener('transitionend', () => {
    state.todos = state.todos.filter(todo => todo.id !== id);
    saveTodos();
    render();
}, { once: true });
```

---

## 🔮 Future Enhancements
- [ ] **Drag-and-Drop Reordering**: Allow users to manually prioritize tasks using the HTML5 Drag and Drop API.
- [ ] **Sub-tasks & Checklists**: Nest sub-steps inside main tasks for granular tracking.
- [ ] **Categories/Tags**: Color-coded category tags to group personal, work, and wellness items.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
