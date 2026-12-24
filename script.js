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
const categoryFilter = document.getElementById("category-filter");

const filterButtons = document.querySelectorAll(".filter-btn");
const filterContainer = document.querySelector(".filters");

// Navigation elements
const navLinks = document.querySelectorAll(".nav-link");
const pageTitle = document.getElementById("page-title");
const pageSubtitle = document.getElementById("page-subtitle");
const statsSection = document.getElementById("stats-section");
const settingsSection = document.getElementById("settings-section");
const taskSection = document.getElementById("task-section");
const taskSectionTitle = document.getElementById("task-section-title");

// Settings elements
const settingsName = document.getElementById("settings-name");
const settingsTheme = document.getElementById("settings-theme");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const profile = document.querySelector(".profile");

// Load saved preferences
let settings = JSON.parse(localStorage.getItem("settings")) || {
    name: "",
    theme: "dark"
};

// Calendar elements
const calendarSection = document.getElementById("calendar-section");
const calendarGrid = document.getElementById("calendar-grid");
const calendarMonth = document.getElementById("calendar-month");
const prevMonthBtn = document.getElementById("prev-month-btn");
const nextMonthBtn = document.getElementById("next-month-btn");

// Calendar data
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let selectedCalendarDate = "";

// Empty state elements
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyMessage = document.getElementById("empty-message");

// Track the current page
let currentPage = "overview";

// Statistics elements
const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const overdueTasks = document.getElementById("overdue-tasks");

// Add task form elements
const addTaskForm = document.getElementById("add-task-form");
const newTaskInput = document.getElementById("new-task-input");
const taskPriority = document.getElementById("task-priority");
const taskDueDate = document.getElementById("task-due-date");
const taskCategory = document.getElementById("task-category");
const saveTaskBtn = document.getElementById("save-task-btn");
const cancelTaskBtn = document.getElementById("cancel-task-btn");

// Track the task being edited
let editingTaskId = null;

// Show the add task form
addTaskBtn.addEventListener("click", function () {

    editingTaskId = null;

    newTaskInput.value = "";
    taskPriority.value = "medium";
    taskCategory.value = "general";
    taskDueDate.value =
        currentPage === "calendar" ? selectedCalendarDate : "";
    saveTaskBtn.textContent = "Add Task";

    addTaskForm.hidden = false;

    newTaskInput.focus();

});

// Hide the add task form
cancelTaskBtn.addEventListener("click", function () {

    addTaskForm.hidden = true;

    newTaskInput.value = "";
    taskPriority.value = "medium";
    taskCategory.value = "general";
    taskDueDate.value = "";

    editingTaskId = null;

    saveTaskBtn.textContent = "Add Task";

});

// Save a new task or update an existing task
saveTaskBtn.addEventListener("click", function () {

    const taskName = newTaskInput.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDueDate.value;
    const category = taskCategory.value;

    // Check whether the input is empty
    if (taskName === "") {
        alert("Please enter a task!");
        return;
    }

    // Check whether we are editing a task
    if (editingTaskId !== null) {

        const task = tasks.find(function (item) {
            return item.id === editingTaskId;
        });

        // Update the existing task
        if (task) {
            task.title = taskName;
            task.priority = priority;
            task.dueDate = dueDate;
            task.category = category;
        }

    } else {

        // Create a new task
        const newTask = {
        id: Date.now(),
        title: taskName,
        priority: priority,
        dueDate: dueDate,
        category: category,
        completed: false
    };

        tasks.push(newTask);
    }

    // Save tasks to local storage
    saveTasks();

    // Reset the editing mode
    editingTaskId = null;

    // Reset the form
    newTaskInput.value = "";
    taskPriority.value = "medium";
    taskCategory.value = "general";
    taskDueDate.value = "";

    saveTaskBtn.textContent = "Add Task";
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

// Check whether a task is overdue
function isOverdue(task) {

    if (task.completed || !task.dueDate) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(task.dueDate + "T00:00:00");

    return dueDate < today;

}

// Update task statistics
function updateStatistics() {

    const total = tasks.length;

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    const pendingCount = total - completedCount;

    const overdueCount = tasks.filter(function (task) {
        return isOverdue(task);
    }).length;

    totalTasks.textContent = total;
    completedTasks.textContent = completedCount;
    pendingTasks.textContent = pendingCount;
    overdueTasks.textContent = overdueCount;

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
    const selectedCategory = categoryFilter.value;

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

        // Find the task data
        const taskId = Number(task.dataset.id);

        const taskData = tasks.find(function (item) {
            return item.id === taskId;
        });

        // Filter according to the selected page
        let matchesPage = true;

        if (currentPage === "upcoming") {

            matchesPage = Boolean(
                taskData.dueDate &&
                !taskData.completed &&
                !isOverdue(taskData)
            );

        } else if (currentPage === "calendar") {

            const monthString =
                currentYear + "-" +
                String(currentMonth + 1).padStart(2, "0");

            if (selectedCalendarDate !== "") {

                matchesPage =
                    taskData.dueDate === selectedCalendarDate;

            } else {

                matchesPage = Boolean(
                    taskData.dueDate &&
                    taskData.dueDate.startsWith(monthString)
                );

            }

            } else if (currentPage === "completed") {

            matchesPage = taskData.completed;

        }

        // Show or hide matching tasks
        // Check whether the task matches the selected category
        const matchesCategory =
            selectedCategory === "all" ||
            (taskData.category || "general") === selectedCategory;

        if (matchesSearch && matchesFilter && matchesPage && matchesCategory) {
            task.style.display = "flex";
        } else {
            task.style.display = "none";
        }

    });

    updateEmptyState();
}


// Update the empty task state
function updateEmptyState() {

    const allTasks = taskList.querySelectorAll(".task-card");

    const visibleTasks = Array.from(allTasks).filter(function (task) {
        return task.style.display !== "none";
    });

    // Hide empty state when tasks are visible
    emptyState.hidden = visibleTasks.length > 0;

    // Display the appropriate message
    if (searchInput.value.trim() !== "") {

        emptyTitle.textContent = "No matching tasks";
        emptyMessage.textContent = "Try another search.";

    } else if (currentPage === "completed") {

        emptyTitle.textContent = "No completed tasks yet";
        emptyMessage.textContent = "Tasks you complete will appear here.";

    } else if (currentPage === "upcoming") {

        emptyTitle.textContent = "No upcoming tasks";
        emptyMessage.textContent = "Your upcoming deadlines will appear here.";

    } else if (currentPage === "calendar") {

        emptyTitle.textContent = "No scheduled tasks";
        emptyMessage.textContent = "There are no tasks scheduled for this period.";

    } else if (tasks.length === 0) {

        emptyTitle.textContent = "No tasks yet";
        emptyMessage.textContent = "Add a new task to get started.";

    } else {

        emptyTitle.textContent = "No matching tasks";
        emptyMessage.textContent = "Try changing your filters.";

    }

}

// Search event
searchInput.addEventListener("input", filterAndSearchTasks);

// Category filter event
categoryFilter.addEventListener("change", filterAndSearchTasks);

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
                <span class="category-badge"></span>
            </div>

            <span class="task-due-date"></span>

            <button class="edit-task-btn">Edit</button>
            <button class="delete-task-btn">Delete</button>
        `;

        taskCard.querySelector("h3").textContent = task.title;

        // Display task category
        const category = task.category || "general";

        const categoryBadge = taskCard.querySelector(".category-badge");

        categoryBadge.textContent = category;

        categoryBadge.classList.add("category-" + category);

        // Display task due date
        taskCard.querySelector(".task-due-date").textContent =
            task.dueDate || "No due date";

        // Highlight overdue tasks
        if (isOverdue(task)) {

        taskCard.classList.add("overdue-task");

        taskCard.querySelector(".task-due-date").textContent =
        "Overdue: " + task.dueDate;

}
        
        // Display task completion status
        taskCard.querySelector(".task-checkbox").checked = task.completed;

        if (task.completed) {
            taskCard.querySelector("h3").classList.add("completed");
        }

        taskList.appendChild(taskCard);

    });

        updateStatistics();
        filterAndSearchTasks();

    // Refresh calendar task indicators
    if (currentPage === "calendar") {
        renderCalendar();
    }
}

// Save tasks to local storage
function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

}

// Edit an existing task
taskList.addEventListener("click", function (event) {

    if (event.target.classList.contains("edit-task-btn")) {

        const taskCard = event.target.closest(".task-card");

        const taskId = Number(taskCard.dataset.id);

        const task = tasks.find(function (item) {
            return item.id === taskId;
        });

        if (task) {

            editingTaskId = task.id;

            newTaskInput.value = task.title;
            taskPriority.value = task.priority;
            taskDueDate.value = task.dueDate || "";
            taskCategory.value = task.category || "general";

            addTaskForm.hidden = false;

            saveTaskBtn.textContent = "Save Changes";

            newTaskInput.focus();
        }

    }

});

// Delete a task
taskList.addEventListener("click", function (event) {

    if (event.target.classList.contains("delete-task-btn")) {

        const taskCard = event.target.closest(".task-card");

        const taskId = Number(taskCard.dataset.id);

        // Confirm deletion
        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) {
            return;
        }

        // Remove the selected task
        tasks = tasks.filter(function (task) {
            return task.id !== taskId;
        });

        // Cancel editing if the deleted task was being edited
        if (editingTaskId === taskId) {
            editingTaskId = null;
            newTaskInput.value = "";
            saveTaskBtn.textContent = "Add Task";
            addTaskForm.hidden = true;
        }

        // Save updated tasks
        saveTasks();

        // Display updated tasks
        renderTasks();

        filterAndSearchTasks();
    }

});

        // Sidebar navigation
        navLinks.forEach(function (link) {

            link.addEventListener("click", function (event) {

                event.preventDefault();

                const selectedPage = link.dataset.page;


        currentPage = selectedPage;

        // Show or hide Settings and Tasks
        settingsSection.hidden = currentPage !== "settings";
        taskSection.hidden = currentPage === "settings";

        // Show the calendar only on the Calendar page
        calendarSection.hidden = currentPage !== "calendar";

        if (currentPage === "calendar") {
            selectedCalendarDate = "";
            renderCalendar();
        }

        // Reset the task form when changing pages
        cancelTaskBtn.click();

        // Show or hide task filters
        if (currentPage === "upcoming" || currentPage === "completed") {

            filterContainer.style.display = "none";

        } else {

            filterContainer.style.display = "flex";

        }

        // Hide Add New Task on the Completed page
        if (currentPage === "completed") {

            addTaskBtn.style.display = "none";

        } else {

            addTaskBtn.style.display = "block";

        }

        // Update active navigation link
        navLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

        // Reset search and filters
        searchInput.value = "";
        categoryFilter.value = "all";

        filterButtons.forEach(function (button) {
            button.classList.toggle(
                "active",
                button.dataset.filter === "all"
            );
        });

        // Update page content
        if (currentPage === "overview") {

            pageTitle.textContent = getGreeting();
            pageSubtitle.textContent = "Let's make today productive.";
            taskSectionTitle.textContent = "My Tasks";
            statsSection.style.display = "grid";

        } else if (currentPage === "calendar") {

            pageTitle.textContent = "Calendar";
            pageSubtitle.textContent = "Plan your tasks and deadlines.";
            taskSectionTitle.textContent = "Scheduled Tasks";
            statsSection.style.display = "none";

        } else if (currentPage === "tasks") {

            pageTitle.textContent = "My Tasks";
            pageSubtitle.textContent = "Manage and organize your tasks.";
            taskSectionTitle.textContent = "All Tasks";
            statsSection.style.display = "none";

        } else if (currentPage === "upcoming") {

            pageTitle.textContent = "Upcoming";
            pageSubtitle.textContent = "Stay ahead of your deadlines.";
            taskSectionTitle.textContent = "Upcoming Tasks";
            statsSection.style.display = "none";

        } else if (currentPage === "completed") {

            pageTitle.textContent = "Completed";
            pageSubtitle.textContent = "Review your accomplishments.";
            taskSectionTitle.textContent = "Completed Tasks";
            statsSection.style.display = "none";

        } else if (currentPage === "settings") {

            pageTitle.textContent = "Settings";
            pageSubtitle.textContent = "Personalize and manage your workspace.";
            statsSection.style.display = "none";

        }

        // Apply page filtering
        filterAndSearchTasks();

    });

});

// Generate calendar dates
function renderCalendar() {

    calendarGrid.innerHTML = "";

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();

    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    // Display month and year
    calendarMonth.textContent = new Date(
        currentYear,
        currentMonth
    ).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    // Create empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {

        const emptyDay = document.createElement("div");

        emptyDay.classList.add("calendar-day", "empty");

        calendarGrid.appendChild(emptyDay);

    }

    // Create calendar days
    for (let day = 1; day <= daysInMonth; day++) {

        const dayElement = document.createElement("button");

        dayElement.classList.add("calendar-day");

        dayElement.textContent = day;

        // Create a date in YYYY-MM-DD format
        const dateString =
            currentYear + "-" +
            String(currentMonth + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        dayElement.dataset.date = dateString;

        // Highlight the selected date
        if (dateString === selectedCalendarDate) {
            dayElement.classList.add("selected");
        }

        // Highlight today's date
        const today = new Date();

        if (
            day === today.getDate() &&
            currentMonth === today.getMonth() &&
            currentYear === today.getFullYear()
        ) {
            dayElement.classList.add("today");
        }

        // Check whether tasks exist on this date
        const hasTasks = tasks.some(function (task) {
            return task.dueDate === dateString;
        });

        if (hasTasks) {

            const taskDot = document.createElement("div");

            taskDot.classList.add("calendar-task-dot");

            dayElement.appendChild(taskDot);

        }

        calendarGrid.appendChild(dayElement);

    }

}

// Previous month
prevMonthBtn.addEventListener("click", function () {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    selectedCalendarDate = "";

    taskSectionTitle.textContent = "Scheduled Tasks";

    renderCalendar();
    filterAndSearchTasks();

});

// Next month
nextMonthBtn.addEventListener("click", function () {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    selectedCalendarDate = "";

    taskSectionTitle.textContent = "Scheduled Tasks";

    renderCalendar();
    filterAndSearchTasks();

});

// Select a calendar date
calendarGrid.addEventListener("click", function (event) {

    const selectedDay = event.target.closest(".calendar-day");

    if (!selectedDay || !selectedDay.dataset.date) {
        return;
    }

    selectedCalendarDate = selectedDay.dataset.date;

    taskSectionTitle.textContent =
        "Tasks for " + selectedCalendarDate;

    renderCalendar();

    filterAndSearchTasks();

});

// Generate a personalized greeting
function getGreeting() {

    const hour = new Date().getHours();

    let greeting;

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 18) {
        greeting = "Good afternoon";
    } else {
        greeting = "Good evening";
    }

    if (settings.name) {

        const firstName = settings.name.split(" ")[0];

        greeting += ", " + firstName;

    }

    return greeting + "!";

}

// Update profile information
function updateProfile() {

    const name = settings.name.trim();

    if (name === "") {

        profile.textContent = "TF";

    } else {

        const initials = name
            .split(/\s+/)
            .slice(0, 2)
            .map(function (word) {
                return word.charAt(0).toUpperCase();
            })
            .join("");

        profile.textContent = initials;

    }

    if (currentPage === "overview") {
        pageTitle.textContent = getGreeting();
    }

}

// Apply the selected theme
function applyTheme() {

    document.body.classList.toggle(
        "light-mode",
        settings.theme === "light"
    );

}

// Save user preferences
saveSettingsBtn.addEventListener("click", function () {

    settings.name = settingsName.value.trim();

    settings.theme = settingsTheme.value;

    localStorage.setItem(
        "settings",
        JSON.stringify(settings)
    );

    updateProfile();

    applyTheme();

    alert("Preferences saved successfully!");

});

// Load preferences into the settings form
settingsName.value = settings.name;
settingsTheme.value = settings.theme;

updateProfile();

applyTheme();

renderTasks();