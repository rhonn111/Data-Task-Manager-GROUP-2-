const STORAGE_KEY = "simple_task_manager_tasks_v1";

const startScreen = document.getElementById("start-screen");
const appScreen = document.getElementById("app-screen");
const startBtn = document.getElementById("start-btn");
const backStartBtn = document.getElementById("back-start-btn");

const addTaskForm = document.getElementById("add-task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const pendingCount = document.getElementById("pending-count");

const tabButtons = document.querySelectorAll(".tab-btn");

let tasks = loadTasks();
let activeTab = "pending";

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function showScreen(screen) {
  startScreen.classList.remove("active");
  appScreen.classList.remove("active");
  screen.classList.add("active");
}

function setActiveTab(tabName) {
  activeTab = tabName;
  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  renderTasks();
}

function addTask(title) {
  const trimmed = title.trim();
  if (!trimmed) return;

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    title: trimmed,
    done: false
  });

  saveTasks();
  renderTasks();
}

function markTaskDone(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, done: true } : task
  );
  saveTasks();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  const pendingTasks = tasks.filter((task) => !task.done);
  pendingCount.textContent =
    `${pendingTasks.length} pending ${pendingTasks.length === 1 ? "task" : "tasks"}`;

  const visibleTasks = activeTab === "pending" ? pendingTasks : tasks;
  taskList.innerHTML = "";

  if (visibleTasks.length === 0) {
    emptyMessage.style.display = "block";
    emptyMessage.textContent =
      activeTab === "pending"
        ? "No pending tasks right now."
        : "No tasks added yet.";
    return;
  }

  emptyMessage.style.display = "none";

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;

    const span = document.createElement("span");
    span.className = "task-title";
    span.textContent = task.title;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "btn btn-done";
    doneBtn.textContent = task.done ? "Done" : "Mark as Done";
    doneBtn.disabled = task.done;
    doneBtn.addEventListener("click", () => markTaskDone(task.id));

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-remove";
    removeBtn.textContent = "Remove Task";
    removeBtn.addEventListener("click", () => removeTask(task.id));

    actions.append(doneBtn, removeBtn);
    li.append(span, actions);
    taskList.appendChild(li);
  });
}

// Event Listeners
startBtn.addEventListener("click", () => {
  showScreen(appScreen);
  taskInput.focus();
});

backStartBtn.addEventListener("click", () => {
  showScreen(startScreen);
});

addTaskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
});

// Initial render
renderTasks();