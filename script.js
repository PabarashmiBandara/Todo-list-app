// Task data
let tasks = JSON.parse(localStorage.getItem("tasks")) || [
    {
        id: 1,
        title: "Complete Java assignment",
        priority: "high",
        dueDate: "",
        completed: false
    },
    {
        id: 2,
        title: "Work on portfolio project",
        priority: "medium",
        dueDate: "",
        completed: false
    },
    {
        id: 3,
        title: "Read a book",
        priority: "low",
        dueDate: "",
        completed: false
    }
];

// Select HTML elements
const taskList = document.getElementById("task-list");
const addTaskBtn = document.getElementById("add-task-btn");
const searchInput = document.getElementById("search-input");

const filterButtons = document.querySelectorAll(".filter-btn");

// Statistics elements
const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const overdueTasks = document.getElementById("overdue-tasks");

// Add task form elements
const addTaskForm = document.getElementById("add-task-form");
const newTaskInput = document.getElementById("new-task-input");
const saveTaskBtn = document.getElementById("save-task-btn");
const cancelTaskBtn = document.getElementById("cancel-task-btn");

// Show the add task form
addTaskBtn.addEventListener("click", function () {
    addTaskForm.hidden = false;
    newTaskInput.focus();
});

// Hide the add task form
cancelTaskBtn.addEventListener("click", function () {
    addTaskForm.hidden = true;
    newTaskInput.value = "";
});


// Save a new task
saveTaskBtn.addEventListener("click", function () {

    const taskName = newTaskInput.value.trim();

    // Check whether the input is empty
    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    // Create a new task object
    const newTask = {
        id: Date.now(),
        title: taskName,
        priority: "medium",
        dueDate: "",
        completed: false
    };

    // Add the new task to the array
    tasks.push(newTask);

    // Save tasks to local storage
    saveTasks();

    // Clear the input field
    newTaskInput.value = "";

    // Hide the form
    addTaskForm.hidden = true;

    // Display updated tasks
    renderTasks();

    filterAndSearchTasks();

});

// Update task completion
taskList.addEventListener("change", function (event) {

    if (event.target.classList.contains("task-checkbox")) {

        const taskCard = event.target.closest(".task-card");

        const taskId = Number(taskCard.dataset.id);

        // Find the corresponding task
        const task = tasks.find(function (item) {
            return item.id === taskId;
        });

        // Update completion status
        if (task) {
            task.completed = event.target.checked;
            saveTasks();
        }

        renderTasks();

        filterAndSearchTasks();
    }

});


// Update task statistics
function updateStatistics() {

    const total = tasks.length;

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pendingCount = total - completedCount;

    totalTasks.textContent = total;
    completedTasks.textContent = completedCount;
    pendingTasks.textContent = pendingCount;
    overdueTasks.textContent = 0;

}

 // Filter tasks
filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        filterAndSearchTasks();

    });

});

// Search tasks
function filterAndSearchTasks() {

    const searchText = searchInput.value.toLowerCase();

    // Get the currently selected filter
    const activeFilter = document.querySelector(".filter-btn.active").dataset.filter;

    const allTasks = taskList.querySelectorAll(".task-card");

    allTasks.forEach(function (task) {

        const taskName = task.querySelector("h3").textContent.toLowerCase();
        const checkbox = task.querySelector(".task-checkbox");

        const matchesSearch = taskName.includes(searchText);

        let matchesFilter = false;

        if (activeFilter === "all") {
            matchesFilter = true;
        }
        else if (activeFilter === "pending") {
            matchesFilter = !checkbox.checked;
        }
        else if (activeFilter === "completed") {
            matchesFilter = checkbox.checked;
        }

        if (matchesSearch && matchesFilter) {
            task.style.display = "flex";
        } else {
            task.style.display = "none";
        }

    });
}

// Search event
searchInput.addEventListener("input", filterAndSearchTasks);

// Render tasks from the array
function renderTasks() {

    taskList.innerHTML = "";

    tasks.forEach(function (task) {

        const taskCard = document.createElement("div");

        taskCard.classList.add("task-card");
        taskCard.dataset.id = task.id;

        taskCard.innerHTML = `
            <input type="checkbox" class="task-checkbox">

            <div class="task-info">
                <h3></h3>
                <p class="${task.priority}-priority">
                    ${task.priority} priority
                </p>
            </div>

            <span>No due date</span>
        `;

        taskCard.querySelector("h3").textContent = task.title;
        
        // Display task completion status
        taskCard.querySelector(".task-checkbox").checked = task.completed;

        if (task.completed) {
            taskCard.querySelector("h3").classList.add("completed");
        }

        taskList.appendChild(taskCard);

    });

    updateStatistics();
}

// Save tasks to local storage
function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

}

renderTasks();