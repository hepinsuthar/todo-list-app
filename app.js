const taskInput = document.getElementById('new-task');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.querySelector('.empty-state');
const taskDateInput = document.getElementById('task-date');
const taskTimeInput = document.getElementById('task-time');

function updateEmptyState() {
    const totalTasks = document.querySelectorAll(".task").length;
    const visibleTasks = [...document.querySelectorAll(".task")].filter(
        t => t.style.display !== "none"
    ).length;

    const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter;

    const icon = emptyState.querySelector("i");
    const title = emptyState.querySelector("h3");
    const desc = emptyState.querySelector("p");

    if (totalTasks === 0) {
        emptyState.style.display = "block";
        icon.className = "fas fa-tasks";
        title.textContent = "No tasks yet!";
        desc.textContent = "Add your first task to get started.";
    } 
    else if (visibleTasks === 0) {
        emptyState.style.display = "block";

        if (activeFilter === "active") {
            icon.className = "fas fa-hourglass-half";
            title.textContent = "No active tasks!";
            desc.textContent = "You’re all caught up — no pending work.";
        } 
        else if (activeFilter === "completed") {
            icon.className = "fas fa-check-circle";
            title.textContent = "No completed tasks!";
            desc.textContent = "Finish a task to see it here.";
        } 
        else {
            icon.className = "fas fa-tasks";
            title.textContent = "No tasks yet!";
            desc.textContent = "Add your first task to get started.";
        }
    } 
    else {
        // ✅ Hide when there are visible tasks
        emptyState.style.display = "none";
    }
}


function saveTasks() {
    const tasks = [];
    document.querySelectorAll(".task").forEach(task => {
        const text = task.querySelector(".task-text").textContent;
        const completed = task.classList.contains("completed");

        // Get date and time from inside the element
        const dateTimeEl = task.querySelector(".task-datetime");
        let date = null;
        let time = null;

        if (dateTimeEl && dateTimeEl.dataset.date && dateTimeEl.dataset.time) {
            date = dateTimeEl.dataset.date;
            time = dateTimeEl.dataset.time;
        }

        tasks.push({ text, completed, date, time });
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask(){
    if (taskInput.value.trim() === "") return;
    
    //task container
    const taskEl = document.createElement("div");
    taskEl.classList.add("task");
    taskEl.textContent = taskInput.value;

    // task main text
    const taskTextEl = document.createElement("p");
    taskTextEl.classList.add("task-text");
    taskTextEl.textContent = taskInput.value;

    // date & time under text
    const dateTimeEl = document.createElement("small");
    dateTimeEl.classList.add("task-datetime");
    const date = new Date(`${taskDateInput.value}T${taskTimeInput.value}`);
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    dateTimeEl.innerHTML = `<i class="fa-solid fa-calendar-days"></i> ${formattedDate} at ${formattedTime}`;

    dateTimeEl.dataset.date = taskDateInput.value;
    dateTimeEl.dataset.time = taskTimeInput.value;

    taskEl.textContent = "";

    const contentDiv = document.createElement("div");
    contentDiv.classList.add("task-content");
    contentDiv.appendChild(taskTextEl);
    contentDiv.appendChild(dateTimeEl);
    taskEl.appendChild(contentDiv);


    //checkbox 
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.addEventListener("change", () => {
        taskEl.classList.toggle("completed",checkbox.checked);
        saveTasks();
        updateTaskCounts();
        applyCurrentFilter();

    });
    
    //delete task
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>'
    deleteBtn.classList.add("delete-btn");
    deleteBtn.addEventListener("click",() =>{
        taskEl.remove();
        updateEmptyState();
        saveTasks();
        updateTaskCounts();
        applyCurrentFilter();

    });
    
    taskList.appendChild(taskEl);
    taskEl.appendChild(checkbox);
    taskEl.appendChild(deleteBtn);
    
    updateEmptyState();
    saveTasks();
    updateTaskCounts();
    applyCurrentFilter();

    //after adding task input clear
    taskInput.value = "";
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", function(event){ 
    if(event.key === "Enter") {
        addTask();
    }
});

function loadTasks() {
    const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];
    savedTasks.forEach(taskData => {
        const taskEl = document.createElement("div");
        taskEl.classList.add("task");

        // content container (for text + date)
        const contentDiv = document.createElement("div");
        contentDiv.classList.add("task-content");

        // main text
        const taskTextEl = document.createElement("p");
        taskTextEl.classList.add("task-text");
        taskTextEl.textContent = taskData.text;

        // date & time
        const dateTimeEl = document.createElement("small");
        dateTimeEl.classList.add("task-datetime");

        if (taskData.date && taskData.time) {
            const date = new Date(`${taskData.date}T${taskData.time}`);
            const options = { weekday: 'short', month: 'short', day: 'numeric' };
            const formattedDate = date.toLocaleDateString('en-US', options);
            const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            dateTimeEl.innerHTML = `<i class="fa-solid fa-calendar-days"></i> ${formattedDate} at ${formattedTime}`;

            dateTimeEl.dataset.date = taskData.date;
            dateTimeEl.dataset.time = taskData.time;
        }

        contentDiv.appendChild(taskTextEl);
        contentDiv.appendChild(dateTimeEl);

        // checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.classList.add("task-checkbox");
        checkbox.checked = taskData.completed;

        // delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        deleteBtn.classList.add("delete-btn");

        // combine all
        taskEl.appendChild(contentDiv);
        taskEl.appendChild(checkbox);
        taskEl.appendChild(deleteBtn);
        taskList.appendChild(taskEl);

        // mark completed if needed
        if (taskData.completed) {
            taskEl.classList.add("completed");
        }

        // checkbox change
        checkbox.addEventListener("change", () => {
            taskEl.classList.toggle("completed", checkbox.checked);
            saveTasks();
        });

        // delete button click
        deleteBtn.addEventListener("click", () => {
            taskEl.remove();
            updateEmptyState();
            saveTasks();
        });
    });

    updateEmptyState();
    updateTaskCounts();
    applyCurrentFilter();

}

document.addEventListener("DOMContentLoaded", loadTasks);

function setCurrentDateTime(){
    const now = new Date();

    const today = now.toISOString().split('T')[0];
    
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const time = `${hours}:${minutes}`;

    taskDateInput.value = today;
    taskTimeInput.value = time;
}
window.addEventListener("DOMContentLoaded", setCurrentDateTime);

function updateTaskCounts() {
    const totalTasks = document.querySelectorAll(".task").length;
    const completedTasks = document.querySelectorAll(".task.completed").length;

    document.getElementById("total-tasks").textContent = `${totalTasks} tasks`;
    document.getElementById("completed-tasks").textContent = `${completedTasks} completed`;
}
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        // remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        const filterType = button.dataset.filter;
        applyTaskFilter(filterType);
    });
});

function applyTaskFilter(filterType) {
    const tasks = document.querySelectorAll(".task");

    tasks.forEach(task => {
        const isCompleted = task.classList.contains("completed");

        if (filterType === "all") {
            task.style.display = "flex";
        } 
        else if (filterType === "active" && isCompleted) {
            task.style.display = "none";
        } 
        else if (filterType === "completed" && !isCompleted) {
            task.style.display = "none";
        } 
        else {
            task.style.display = "flex";
        }
    });
    updateEmptyState();
}
function applyCurrentFilter() {
    const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
    applyTaskFilter(activeFilter);
}
