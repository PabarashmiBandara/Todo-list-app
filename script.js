// Select HTML elements
const taskList = document.getElementById("task-list");
const addTaskBtn = document.getElementById("add-task-btn");
const searchInput = document.getElementById("search-input");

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

    // Create a new task card
    const taskCard = document.createElement("div");
    taskCard.classList.add("task-card");

    taskCard.innerHTML = `
        <input type="checkbox">

        <div class="task-info">
            <h3>${taskName}</h3>
            <p class="medium-priority">Medium priority</p>
        </div>

        <span>New Task</span>
    `;

    // Add the task to the task list
    taskList.appendChild(taskCard);

    // Clear the input field
    newTaskInput.value = "";

    // Hide the form
    addTaskForm.hidden = true;

});