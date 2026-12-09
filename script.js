// ===================================
// ZERO//ONE - EduPilot AI
// Step 3: Basic Interactivity
// ===================================

// Find the elements on our website
const startButton = document.getElementById("startButton");
const dashboard = document.getElementById("dashboard");
const taskList = document.getElementById("taskList");

const totalTasksDisplay = document.getElementById("totalTasks");
const completedTasksDisplay = document.getElementById("completedTasks");
const pendingTasksDisplay = document.getElementById("pendingTasks");

// Store our study tasks
let tasks = JSON.parse(localStorage.getItem("eduPilotTasks")) || [];

// When the Start Planning button is clicked
startButton.addEventListener("click", function () {

    // Show the task form
    document.getElementById("taskForm").style.display = "block";

    // Move to the task form
    document.getElementById("taskForm").scrollIntoView({
        behavior: "smooth"
    });
});

// Add a new study task
function addTask() {

    const taskInput = document.getElementById("taskInput");
    const deadlineInput = document.getElementById("deadlineInput");
    const durationInput = document.getElementById("durationInput");

    const taskName = taskInput.value.trim();
    const deadline = deadlineInput.value;
    const duration = Number(durationInput.value);

    // Check whether the student entered a task
    if (taskName === "") {
    alert("Please enter a study task!");
    return;
}

if (!Number.isFinite(duration) || duration <= 0 || duration > 100) {
    alert("Please enter study time between 0.5 and 100 hours.");
    return;
}

    // Create a new task
    const newTask = {
        id: Date.now(),
        name: taskName,
        deadline: deadline,
        duration: duration,
        completed: false
    };

    // Add the task to our list
    tasks.push(newTask);

    // Clear the input fields
    taskInput.value = "";
    deadlineInput.value = "";
    durationInput.value = "1";

    // Update the dashboard
    displayTasks();
}

// Display all tasks
function displayTasks() {

    taskList.innerHTML = "";
    localStorage.setItem("eduPilotTasks", JSON.stringify(tasks));

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <p class="empty-message">
                No tasks yet. Your study journey starts here!
            </p>
        `;
    }

    tasks.forEach(function (task) {

        const taskCard = document.createElement("div");

        taskCard.style.background = "#131f33";
        taskCard.style.padding = "18px";
        taskCard.style.marginTop = "12px";
        taskCard.style.borderRadius = "8px";
        taskCard.style.border = "1px solid #263954";
                // Calculate the task deadline status
        let deadlineStatus = "";

        if (task.deadline && !task.completed) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadlineDate = new Date(task.deadline + "T00:00:00");
            const daysRemaining = Math.round(
                (deadlineDate - today) / (1000 * 60 * 60 * 24)
            );

            if (daysRemaining < 0) {
                deadlineStatus = "Overdue";
            } else if (daysRemaining === 0) {
                deadlineStatus = "Due Today";
            } else if (daysRemaining <= 2) {
                deadlineStatus = "Upcoming";
            } else {
                deadlineStatus = "On Track";
            }
        }

        taskCard.innerHTML = `
            <h3 style="margin-bottom: 5px;">
                ${escapeHTML(task.name)}
            </h3>

            <p style="color: #9ba9c2; font-size: 12px;">
                ${task.deadline
                    ? "Deadline: " + escapeHTML(task.deadline)
                    : "No deadline selected"}
            </p>
            ${deadlineStatus ? `
    <p style="
        margin-top: 10px;
        display: inline-block;
        padding: 5px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
        background: ${
            deadlineStatus === "Overdue" ? "#4a2028" :
            deadlineStatus === "Due Today" ? "#49391d" :
            deadlineStatus === "Upcoming" ? "#183c50" :
            "#193b30"
        };
        color: ${
            deadlineStatus === "Overdue" ? "#ff647c" :
            deadlineStatus === "Due Today" ? "#ffc857" :
            deadlineStatus === "Upcoming" ? "#00c8ff" :
            "#35e6a0"
        };
    ">
        ${deadlineStatus}
    </p>
` : ""}

            <p style="margin-top: 8px; color: ${
                task.completed ? "#35e6a0" : "#00c8ff"
            };">
                ${task.completed ? "Completed ✓" : "Pending"}
            </p>

            <button onclick="toggleTask(${task.id})"
                style="margin-top: 12px;">
                ${task.completed ? "Mark as Pending" : "Mark as Completed"}
            </button>

            <button onclick="deleteTask(${task.id})"
                style="margin-top: 12px; margin-left: 8px;
                background: #ff647c;">
                Delete
            </button>
        `;

        taskList.appendChild(taskCard);
    });

    // Update the task counters
    totalTasksDisplay.textContent = tasks.length;

    const completedCount = tasks.filter(function (task) {
        return task.completed;
    }).length;

    completedTasksDisplay.textContent = completedCount;
    pendingTasksDisplay.textContent = tasks.length - completedCount;
        // Update the study progress bar
    const progressBar = document.getElementById("progressBar");
    const progressPercentage = document.getElementById("progressPercentage");
    const progressMessage = document.getElementById("progressMessage");

    const progress = tasks.length === 0
        ? 0
        : Math.round((completedCount / tasks.length) * 100);

    progressBar.style.width = progress + "%";
    progressPercentage.textContent = progress + "%";

    if (tasks.length === 0) {
        progressMessage.textContent = "Add your first study task to begin tracking progress.";
    } else if (progress === 100) {
        progressMessage.textContent = "Excellent! You have completed all your study tasks.";
    } else {
        progressMessage.textContent = completedCount + " of " + tasks.length + " tasks completed. Keep going!";
    }
}

// Prevent task names from being interpreted as HTML
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}

// Mark a task as completed or pending
function toggleTask(taskId) {

    tasks = tasks.map(function (task) {

        if (task.id === taskId) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    displayTasks();
}

// Delete a task
function deleteTask(taskId) {

    tasks = tasks.filter(function (task) {
        return task.id !== taskId;
    });

    displayTasks();
}

// Show the initial dashboard
displayTasks();

console.log("EduPilot AI is ready!");

// =====================================
// Adaptive Study Planner
// =====================================

const missedTaskSelect = document.getElementById("missedTask");
const rescheduleButton = document.getElementById("rescheduleButton");
const adaptivePlanResult = document.getElementById("adaptivePlanResult");

// Display unfinished tasks in the dropdown
function updateMissedTaskOptions() {
    missedTaskSelect.innerHTML = '<option value="">Choose a task</option>';

    const pendingTasks = tasks.filter(task => !task.completed);

        if (pendingTasks.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "No unfinished tasks available";
        missedTaskSelect.appendChild(option);
        return;
    }

    pendingTasks.forEach(function (task) {
        const option = document.createElement("option");
        option.value = task.id;
        option.textContent = task.name;
        missedTaskSelect.appendChild(option);
    });
}

// Recommend a new study session for the selected task
rescheduleButton.addEventListener("click", function () {
    const selectedTaskId = Number(missedTaskSelect.value);

    if (!missedTaskSelect.value) {
        adaptivePlanResult.textContent = "Please select an unfinished task.";
        return;
    }

    const selectedTask = tasks.find(function (task) {
        return task.id === selectedTaskId && !task.completed;
    });

    if (!selectedTask) {
        adaptivePlanResult.textContent =
            "This task is no longer pending. Please refresh your task list.";
        updateMissedTaskOptions();
        return;
    }

    const recommendedHours = Number(selectedTask.duration) || 1;

    adaptivePlanResult.innerHTML = `
        <div style="
            background:#131f33;
            padding:18px;
            margin-top:15px;
            border-radius:8px;
            border:1px solid #00c8ff;
        ">
            <h3 style="color:#00c8ff;">Updated Study Recommendation</h3>
            <p style="margin-top:10px;">
                Task: <strong>${escapeHTML(selectedTask.name)}</strong>
            </p>
            <p style="margin-top:8px;">
                Recommended study time: ${recommendedHours} hour(s)
            </p>
            <p style="margin-top:8px;">
                Recommendation: Schedule this unfinished task in your next available study session.
            </p>
            <p style="margin-top:8px;color:#9ba9c2;">
                This is a recommendation. Your existing timetable has not been changed automatically.
            </p>
        </div>
    `;
});

// Update the dropdown when tasks are added or completed
const originalDisplayTasks = displayTasks;

displayTasks = function () {
    originalDisplayTasks();
    updateMissedTaskOptions();
};

updateMissedTaskOptions();

// =====================================
// Module Score Analysis
// =====================================

let moduleScores = JSON.parse(
    localStorage.getItem("eduPilotModuleScores")
) || [];

const addScoreButton = document.getElementById("addScoreButton");
const moduleScoreList = document.getElementById("moduleScoreList");
const weakTopicResult = document.getElementById("weakTopicResult");

function displayModuleScores() {
    moduleScoreList.innerHTML = "";

    if (moduleScores.length === 0) {
        moduleScoreList.innerHTML = "<p>No module scores added yet.</p>";
        weakTopicResult.innerHTML = "";
        localStorage.setItem("eduPilotModuleScores", JSON.stringify(moduleScores));
        return;
    }

    moduleScores.forEach(function (module, index) {
        const scoreCard = document.createElement("div");

        scoreCard.style.background = "#131f33";
        scoreCard.style.padding = "14px";
        scoreCard.style.marginTop = "10px";
        scoreCard.style.borderRadius = "8px";
        scoreCard.style.border = "1px solid #263954";

        const moduleTitle = document.createElement("h3");
        moduleTitle.textContent = module.name;

        const moduleScoreText = document.createElement("p");
        moduleScoreText.textContent = "Score: " + module.score + "%";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#ff647c";
        deleteButton.style.marginTop = "8px";

        deleteButton.addEventListener("click", function () {
            deleteModuleScore(index);
        });

        scoreCard.appendChild(moduleTitle);
        scoreCard.appendChild(moduleScoreText);
        scoreCard.appendChild(deleteButton);

        moduleScoreList.appendChild(scoreCard);
    });

    const weakestModule = moduleScores.reduce(function (lowest, current) {
        return current.score < lowest.score ? current : lowest;
    });

    let recommendation;

    if (weakestModule.score < 50) {
        recommendation = "Review your lessons and practise more exercises.";
    } else if (weakestModule.score < 75) {
        recommendation = "Review your mistakes and try another practice test.";
    } else {
        recommendation = "Good progress! Continue revising to maintain your score.";
    }

    weakTopicResult.innerHTML = `
        <div style="background:#131f33;padding:18px;margin-top:18px;border-radius:8px;border:1px solid #00c8ff;">
            <h3 style="color:#00c8ff;">Study Recommendation</h3>
            <p>Lowest-scoring module: <strong>${escapeHTML(weakestModule.name)}</strong></p>
            <p>Score: ${weakestModule.score}%</p>
            <p>${recommendation}</p>
        </div>
    `;

    localStorage.setItem(
        "eduPilotModuleScores",
        JSON.stringify(moduleScores)
    );
}

addScoreButton.addEventListener("click", function () {
    const nameInput = document.getElementById("moduleName");
    const scoreInput = document.getElementById("moduleScore");

    const name = nameInput.value.trim();
    const scoreText = scoreInput.value.trim();
    const score = Number(scoreText);

    if (name === "") {
        alert("Please enter a module name.");
        return;
    }

    if (scoreText === "" || !Number.isFinite(score) || score < 0 || score > 100) {
        alert("Please enter a score between 0 and 100.");
        return;
    }

    moduleScores.push({
        name: name,
        score: score
    });

    nameInput.value = "";
    scoreInput.value = "";

    displayModuleScores();
});

function deleteModuleScore(index) {
    moduleScores.splice(index, 1);
    displayModuleScores();
}

displayModuleScores();
// =====================================
// ZERO//ONE - Smart Study Planner
// =====================================

// =====================================
// ZERO//ONE - Daily Study Timetable
// =====================================

const generatePlanButton =
    document.getElementById("generatePlanButton");

generatePlanButton.addEventListener("click", function () {

    const studyHours = Number(
        document.getElementById("studyHours").value
    );

    const result =
        document.getElementById("studyPlanResult");

    if (!Number.isFinite(studyHours) ||
        studyHours < 1 || studyHours > 12) {

        result.textContent =
            "Please enter between 1 and 12 study hours per day.";
        return;
    }

    const pendingTasks = tasks
        .filter(task => !task.completed)
        .map(task => ({
            ...task,
            remainingHours: Number(task.duration) || 1
        }));

    if (pendingTasks.length === 0) {
        result.textContent =
            "You have no pending tasks. Add a task first!";
        return;
    }

    // Sort tasks by earliest deadline first
    pendingTasks.sort(function (a, b) {

        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;

        return a.deadline.localeCompare(b.deadline);
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let planHTML = `
        <h3 style="margin-bottom:15px;">
             Your Daily Study Timetable
        </h3>
        <p style="color:#9ba9c2;margin-bottom:20px;">
            Available study time: ${studyHours} hours per day
        </p>
    `;

    let day = 0;
    let hasOverdueTask = false;

    // Continue until all tasks have been scheduled
    while (pendingTasks.some(task => task.remainingHours > 0)) {

        const currentDay = new Date(today);
        currentDay.setDate(today.getDate() + day);

        const dateLabel = currentDay.toLocaleDateString(
            "en-GB",
            {
                weekday: "long",
                day: "numeric",
                month: "short"
            }
        );

        let remainingToday = studyHours;
        let dailyHTML = "";

        for (const task of pendingTasks) {

            if (remainingToday <= 0) break;
            if (task.remainingHours <= 0) continue;

            // Check whether the deadline has already passed
if (task.deadline) {
    const deadlineDate = new Date(task.deadline + "T00:00:00");

    if (deadlineDate < currentDay) {
        hasOverdueTask = true;
    }
}

            const allocatedHours = Math.min(
                task.remainingHours,
                remainingToday
            );

            dailyHTML += `
                <div style="
                    background:#131f33;
                    border:1px solid #263954;
                    border-radius:8px;
                    padding:14px;
                    margin-top:10px;
                ">
                    <strong>${escapeHTML(task.name)}</strong>

                    <p style="
                        color:#00c8ff;
                        margin-top:5px;
                        font-size:13px;
                    ">
                        Study for ${allocatedHours} hour(s)
                    </p>

                    <p style="
                        color:#9ba9c2;
                        font-size:12px;
                    ">
                        ${
                            task.deadline
                                ? "Deadline: " +
                                  escapeHTML(task.deadline)
                                : "No deadline set"
                        }
                    </p>
                </div>
            `;

            task.remainingHours -= allocatedHours;
            remainingToday -= allocatedHours;
        }

        if (dailyHTML) {
            planHTML += `
                <div style="margin-bottom:25px;">
                    <h3 style="color:#00c8ff;">
                        Day ${day + 1} — ${dateLabel}
                    </h3>
                    ${dailyHTML}
                </div>
            `;
        }

        day++;

        // Prevent an endless loop if all remaining tasks
        // have deadlines that have already passed.
        if (day > 365) break;

        if (
            pendingTasks.every(task =>
                task.remainingHours <= 0 ||
                (
                    task.deadline &&
                    new Date(task.deadline + "T00:00:00") < currentDay
                )
            )
        ) {
            break;
        }
    }

    if (hasOverdueTask) {
        planHTML += `
            <p style="
                color:#ffb86b;
                margin-top:15px;
            ">
                 Some tasks have deadlines that have passed.
                Review them and update their deadlines if necessary.
            </p>
        `;
    }

    planHTML += `
        <p style="
            color:#9ba9c2;
            font-size:12px;
            margin-top:20px;
        ">
            This is a rule-based timetable prototype.
            Review the suggested plan before following it.
        </p>
    `;

    result.innerHTML = planHTML;

});

// =====================================
// EduPilot AI Study Assistant
// Free Rule-Based Version
// =====================================

const chatInput = document.getElementById("chatInput");
const sendChatButton = document.getElementById("sendChatButton");
const chatMessages = document.getElementById("chatMessages");

function addChatMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.classList.add("chat-message");
    messageElement.classList.add(
        sender === "user" ? "user-message" : "assistant-message"
    );

    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Free study assistant: answers common questions using rules.
function getStudyResponse(question) {
    const text = question.toLowerCase().trim();

    if (/\b(hi|hello|hey)\b/.test(text)) {
        return "Hello! Welcome to EduPilot AI. I can help you with study planning, programming basics, mathematics, and exam preparation. What would you like to learn?";
    }

    if (text.includes("who are you") || text.includes("your name")) {
        return "I am EduPilot AI, your study planning assistant. I can provide study tips, explain basic concepts, and help you organize your learning.";
    }

    if (text.includes("study plan") || text.includes("study schedule")) {
        return "To make a good study plan:\n1. List your subjects and tasks.\n2. Check their deadlines.\n3. Give difficult subjects more time.\n4. Take short breaks between sessions.\n5. Review your progress every day.\n\nYou can also use the Study Timetable feature in EduPilot AI.";
    }

    if (text.includes("exam") || text.includes("revision")) {
        return "Exam preparation tips:\n1. Make a revision timetable.\n2. Study one topic at a time.\n3. Practise past-paper questions.\n4. Review your mistakes.\n5. Get enough sleep before the exam.";
    }

    if (
        text.includes("programming") ||
        text.includes("javascript") ||
        text.includes("coding")
    ) {
        return "Programming means giving a computer instructions to perform tasks. JavaScript is a programming language used to make websites interactive. Start with variables, data types, conditions, loops, and functions. Which topic would you like to learn?";
    }

    if (text.includes("html")) {
        return "HTML stands for HyperText Markup Language. It structures webpage content using elements such as headings, paragraphs, links, images, and buttons.";
    }

    if (text.includes("css")) {
        return "CSS stands for Cascading Style Sheets. It controls how a webpage looks, including colours, fonts, spacing, layouts, and responsive designs.";
    }

    if (
        text.includes("math") ||
        text.includes("mathematics") ||
        text.includes("equation")
    ) {
        return "I can offer basic mathematics study guidance. Start by identifying what the question asks, write down the relevant formula or rule, solve one step at a time, and check your answer. Try entering a specific topic, such as algebra, fractions, or equations.";
    }

    if (
        text.includes("motivation") ||
        text.includes("lazy") ||
        text.includes("procrastinat")
    ) {
        return "Start small! Choose one task and study for just 15 minutes. Put distractions away, take a short break afterwards, and celebrate your progress. Consistency is more important than studying for many hours at once.";
    }

    if (
        text.includes("deadline") ||
        text.includes("assignment") ||
        text.includes("task")
    ) {
        return "For assignments and deadlines:\n1. Write down the due date.\n2. Divide the work into smaller tasks.\n3. Start with the most urgent task.\n4. Leave time to review your work.\n\nYou can add your study tasks and deadlines to EduPilot AI.";
    }

    if (text.includes("thank")) {
        return "You're welcome! Keep learning and making progress. You can ask me about study planning, programming basics, mathematics, or exam preparation.";
    }

    // Time management
    if (
        text.includes("time management") ||
        text.includes("manage my time")
    ) {
        return "Time management tips:\n1. List your daily tasks.\n2. Prioritize important work.\n3. Set a time limit for each task.\n4. Avoid distractions.\n5. Review your progress every evening.";
    }

    // Focus and concentration
    if (
        text.includes("focus") ||
        text.includes("concentrate")
    ) {
        return "To improve your concentration:\n1. Study in a quiet place.\n2. Keep your phone away.\n3. Study for 25 minutes, then take a 5-minute break.\n4. Set one clear goal for each session.\n5. Drink water and get enough sleep.";
    }

    // Stress and anxiety
    if (
        text.includes("stress") ||
        text.includes("anxious") ||
        text.includes("overwhelmed")
    ) {
        return "It's okay to feel stressed sometimes. Take a few slow breaths, break your work into small steps, and start with one manageable task. Remember to take breaks and ask someone you trust for support if you need it.";
    }

    // Learning programming
    if (
        text.includes("learn coding") ||
        text.includes("learn programming")
    ) {
        return "Beginner coding roadmap:\n1. Learn HTML to structure webpages.\n2. Learn CSS to style them.\n3. Learn JavaScript to add interactivity.\n4. Practise small projects.\n5. Learn to find and fix errors. Practise a little every day!";
    }

    // Project guidance
    if (
        text.includes("project") ||
        text.includes("hackathon")
    ) {
        return "For your project:\n1. Identify the problem you want to solve.\n2. Choose the most important features.\n3. Build one feature at a time.\n4. Test each feature.\n5. Prepare a short demonstration explaining the problem and your solution.";
    }

    // Healthy study habits
    if (
        text.includes("study habits") ||
        text.includes("healthy study")
    ) {
        return "Good study habits include studying consistently, taking short breaks, reviewing notes regularly, practising questions, drinking enough water, and getting sufficient sleep.";
    }


    return "I'm currently using a free, rule-based assistant, so I can answer common study questions but cannot understand every question like a real AI model. Try asking about study planning, exams, programming, HTML, CSS, mathematics, assignments, or motivation.";
}

function sendStudyMessage() {
    const question = chatInput.value.trim();

    if (question === "" || sendChatButton.disabled) {
        return;
    }

    addChatMessage(question, "user");
    chatInput.value = "";
    sendChatButton.disabled = true;

    try {
        const answer = getStudyResponse(question);
        addChatMessage(answer, "assistant");
    } catch (error) {
        addChatMessage(
            "Sorry, something went wrong. Please try again.",
            "assistant"
        );

        console.error("Study Assistant error:", error);
    } finally {
        sendChatButton.disabled = false;
        chatInput.focus();
    }
}

sendChatButton.addEventListener("click", sendStudyMessage);

chatInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        sendStudyMessage();
    }
});
// =====================================
// OUSL Semester & Module Planner
// =====================================

const ouslModules = [
    // Level 3
    { code: "COU3300", name: "Computer Organization and Communication", credits: 3, level: 3, type: "Compulsory" },
    { code: "COU3301", name: "Database Management Systems", credits: 3, level: 3, type: "Compulsory" },
    { code: "COU3202", name: "System Analysis and Design", credits: 2, level: 3, type: "Compulsory" },
    { code: "ADU3330", name: "Discrete Mathematics I", credits: 3, level: 3, type: "Compulsory" },
    { code: "COU3304", name: "Fundamentals of Programming", credits: 3, level: 3, type: "Compulsory" },
    { code: "COU3303", name: "Software Engineering", credits: 3, level: 3, type: "Compulsory" },
    { code: "ITU3201", name: "Web Development", credits: 2, level: 3, type: "Compulsory" },
    { code: "COU3305", name: "Computer Security Concepts", credits: 3, level: 3, type: "Compulsory" },
    { code: "ISU3300", name: "Fundamentals of Information Systems", credits: 3, level: 3, type: "Compulsory" },
    { code: "COU3306", name: "Data Structures and Algorithms", credits: 3, level: 3, type: "Compulsory" },
    { code: "ISU3201", name: "IT Organization", credits: 2, level: 3, type: "Compulsory" },

    // Level 4
    { code: "COU4300", name: "Object Oriented Programming", credits: 3, level: 4, type: "Compulsory" },
    { code: "COU4201", name: "Knowledge Representation and Logic Programming", credits: 2, level: 4, type: "Compulsory" },
    { code: "COU4302", name: "Operating Systems", credits: 3, level: 4, type: "Compulsory" },
    { code: "ISU4200", name: "Professional Practices and Ethics", credits: 2, level: 4, type: "Compulsory" },
    { code: "ADU4230", name: "Discrete Mathematics II", credits: 2, level: 4, type: "Compulsory" },
    { code: "COU4304", name: "Computer Architecture", credits: 3, level: 4, type: "Compulsory" },
    { code: "COU4303", name: "Artificial Intelligence", credits: 3, level: 4, type: "Compulsory" },
    { code: "COU4305", name: "Computer Networks", credits: 3, level: 4, type: "Compulsory" },
    { code: "COU4306", name: "Cryptography", credits: 3, level: 4, type: "Compulsory" },
    { code: "ITU4200", name: "Software Validation and Assurance", credits: 2, level: 4, type: "Compulsory" },
    { code: "ADU4231", name: "Probability and Statistics", credits: 2, level: 4, type: "Compulsory" },
    { code: "ITU4202", name: "User Experience Design", credits: 2, level: 4, type: "Compulsory" },

    // Level 5 compulsory modules
    { code: "ITU5300", name: "Human-Computer Interaction", credits: 3, level: 5, type: "Compulsory" },
    { code: "ADU5330", name: "Inferential Techniques and Statistical Modeling", credits: 3, level: 5, type: "Compulsory" },
    { code: "ITU5303", name: "Multimedia Design and Technology", credits: 3, level: 5, type: "Compulsory" },
    { code: "ISU5301", name: "Industry Sustainability and Law", credits: 3, level: 5, type: "Compulsory" },
    { code: "ITU5307", name: "Cybersecurity", credits: 3, level: 5, type: "Compulsory" },
    { code: "ITU5306", name: "Internet of Things", credits: 3, level: 5, type: "Compulsory" },
    { code: "ITU5309", name: "Virtual Systems and Services", credits: 3, level: 5, type: "Compulsory" },

    // Level 5 optional modules
    { code: "COU5300", name: "Artificial Neural Networks", credits: 3, level: 5, type: "Optional" },
    { code: "ITU5301", name: "Software Quality Assurance", credits: 3, level: 5, type: "Optional" },
    { code: "ISU5300", name: "Management Information Systems", credits: 3, level: 5, type: "Optional" },
    { code: "ITU5302", name: "Data Scalability and Analytics", credits: 3, level: 5, type: "Optional" },
    { code: "ITU5305", name: "Enterprise Application Development", credits: 3, level: 5, type: "Optional" },
    { code: "ITU5304", name: "Wireless and Cellular Networks", credits: 3, level: 5, type: "Optional" },
    { code: "ITU5308", name: "Web Technologies", credits: 3, level: 5, type: "Optional" },
    { code: "COU5301", name: "Cloud Computing", credits: 3, level: 5, type: "Optional" }
];

const moduleLevel = document.getElementById("moduleLevel");
const moduleSearch = document.getElementById("moduleSearch");
const moduleList = document.getElementById("moduleList");
const totalModules = document.getElementById("totalModules");
const completedModules = document.getElementById("completedModules");
const creditsEarned = document.getElementById("creditsEarned");

const moduleStatuses = JSON.parse(
    localStorage.getItem("eduPilotModuleStatuses") || "{}"
);

function displayModules() {
    const selectedLevel = Number(moduleLevel.value);
    const searchText = moduleSearch.value.toLowerCase().trim();

    const filteredModules = ouslModules.filter(function (module) {
        return module.level === selectedLevel &&
            (module.code.toLowerCase().includes(searchText) ||
             module.name.toLowerCase().includes(searchText));
    });

    moduleList.innerHTML = "";

    filteredModules.forEach(function (module) {
        const status = moduleStatuses[module.code] || "Not Started";

        const card = document.createElement("div");
        card.className = "module-card";

        card.innerHTML = `
            <p class="module-code">${module.code}</p>
            <h3>${module.name}</h3>
            <p>Credits: ${module.credits}</p>
            <p>Type: ${module.type}</p>
            <label>Status</label>
            <select data-module-code="${module.code}">
                <option value="Not Started" ${status === "Not Started" ? "selected" : ""}>Not Started</option>
                <option value="Studying" ${status === "Studying" ? "selected" : ""}>Studying</option>
                <option value="Completed" ${status === "Completed" ? "selected" : ""}>Completed</option>
                <option value="Exempted" ${status === "Exempted" ? "selected" : ""}>Exempted</option>
            </select>
        `;

        moduleList.appendChild(card);
    });

    const levelModules = ouslModules.filter(
        module => module.level === selectedLevel
    );

    const completed = levelModules.filter(module =>
        moduleStatuses[module.code] === "Completed"
    );

    totalModules.textContent = levelModules.length;
    completedModules.textContent = completed.length;
    creditsEarned.textContent = completed.reduce(
        (sum, module) => sum + module.credits, 0
    );

    if (filteredModules.length === 0) {
        moduleList.innerHTML = "<p>No matching modules found.</p>";
    }
}

moduleList.addEventListener("change", function (event) {
    if (event.target.matches("select[data-module-code]")) {
        const code = event.target.dataset.moduleCode;
        moduleStatuses[code] = event.target.value;

        localStorage.setItem(
            "eduPilotModuleStatuses",
            JSON.stringify(moduleStatuses)
        );

        displayModules();
    }
});

moduleLevel.addEventListener("change", displayModules);
moduleSearch.addEventListener("input", displayModules);

displayModules();
// =====================================
// EduPilot AI Assessment Planner
// =====================================

const assessmentForm = document.getElementById("assessmentForm");
const assessmentTitle = document.getElementById("assessmentTitle");
const assessmentType = document.getElementById("assessmentType");
const assessmentModule = document.getElementById("assessmentModule");
const assessmentDeadline = document.getElementById("assessmentDeadline");
const assessmentList = document.getElementById("assessmentList");

const totalAssessments = document.getElementById("totalAssessments");
const pendingAssessments = document.getElementById("pendingAssessments");
const completedAssessments = document.getElementById("completedAssessments");

let assessments = JSON.parse(
    localStorage.getItem("eduPilotAssessments") || "[]"
);

// Save assessments in the browser
function saveAssessments() {
    localStorage.setItem(
        "eduPilotAssessments",
        JSON.stringify(assessments)
    );
}

// Display assessment deadlines and status
function displayAssessments() {
    assessmentList.innerHTML = "";

    assessments.sort(function (a, b) {
        return a.deadline.localeCompare(b.deadline);
    });

    assessments.forEach(function (assessment) {
        const card = document.createElement("div");
        card.className = "assessment-card";

        let deadlineStatus = "";

        if (assessment.status !== "Completed") {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const deadline = new Date(assessment.deadline + "T00:00:00");
            const daysRemaining = Math.round(
                (deadline - today) / (1000 * 60 * 60 * 24)
            );

            if (daysRemaining < 0) {
                deadlineStatus = "Overdue";
            } else if (daysRemaining === 0) {
                deadlineStatus = "Due Today";
            } else if (daysRemaining <= 3) {
                deadlineStatus = "Due Soon";
            } else {
                deadlineStatus = "Upcoming";
            }
        }

        const title = document.createElement("h3");
        title.textContent = assessment.title;

        const type = document.createElement("p");
        type.textContent = "Type: " + assessment.type;

        const module = document.createElement("p");
        module.textContent = "Module: " + assessment.module;

        const deadline = document.createElement("p");
        deadline.textContent = "Deadline: " + assessment.deadline;

        const status = document.createElement("p");
        status.className = "assessment-status";
        status.textContent = assessment.status === "Completed"
            ? "Completed"
            : deadlineStatus;

        const completeButton = document.createElement("button");
        completeButton.textContent = assessment.status === "Completed"
            ? "Mark Pending"
            : "Mark Completed";

        completeButton.addEventListener("click", function () {
            assessment.status = assessment.status === "Completed"
                ? "Pending"
                : "Completed";

            saveAssessments();
            displayAssessments();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            assessments = assessments.filter(function (item) {
                return item.id !== assessment.id;
            });

            saveAssessments();
            displayAssessments();
        });

        card.appendChild(title);
        card.appendChild(type);
        card.appendChild(module);
        card.appendChild(deadline);
        card.appendChild(status);
        card.appendChild(completeButton);
        card.appendChild(deleteButton);

        assessmentList.appendChild(card);
    });

    const completed = assessments.filter(function (assessment) {
        return assessment.status === "Completed";
    }).length;

    totalAssessments.textContent = assessments.length;
    completedAssessments.textContent = completed;
    pendingAssessments.textContent = assessments.length - completed;

    if (assessments.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent =
            "No assessments yet. Add your first assessment above.";
        assessmentList.appendChild(emptyMessage);
    }
}

// Add a new assessment
assessmentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const newAssessment = {
        id: Date.now(),
        title: assessmentTitle.value.trim(),
        type: assessmentType.value,
        module: assessmentModule.value.trim().toUpperCase(),
        deadline: assessmentDeadline.value,
        status: "Pending"
    };

    if (
        !newAssessment.title ||
        !newAssessment.module ||
        !newAssessment.deadline
    ) {
        return;
    }

    assessments.push(newAssessment);

    saveAssessments();
    displayAssessments();

    assessmentForm.reset();
});

// Show assessments when the website opens
displayAssessments();
// EduPilot AI Prerequisite Checker

(function () {
    const requirements = {
        ADU3330: {
            name: "Discrete Mathematics I",
            level: 3,
            prerequisite: "ADE3430",
            prerequisiteName: "Foundational Mathematics",
            acceptedStatuses: ["Completed", "Exempted"],
            requirementType: "CR/EL/P/Ex"
        },

        COU3303: {
            name: "Software Engineering",
            level: 3,
            prerequisite: "COU3202",
            prerequisiteName: "System Analysis and Design",
            acceptedStatuses: ["Completed", "Exempted"],
            requirementType: "CR/EL/P/Ex"
        },

        COU3306: {
            name: "Data Structures and Algorithms",
            level: 3,
            prerequisite: "COU3304",
            prerequisiteName: "Fundamentals of Programming",
            acceptedStatuses: ["Completed", "Exempted"],
            requirementType: "CR/EL/P/Ex"
        },

        COU4303: {
            name: "Artificial Intelligence",
            level: 4,
            prerequisite: "COU4201",
            prerequisiteName:
                "Knowledge Representation and Logic Programming",
            acceptedStatuses: ["Completed", "Exempted"],
            requirementType: "CR/EL"
        },

        COU4305: {
            name: "Computer Networks",
            level: 4,
            prerequisite: "COU4302",
            prerequisiteName: "Operating Systems",
            acceptedStatuses: ["Completed", "Exempted"],
            requirementType: "CR/EL"
        }
    };

    function initializePrerequisiteChecker() {
        const moduleSelect =
            document.getElementById("prerequisiteModule");

        const checkButton =
            document.getElementById("checkPrerequisiteButton");

        const result =
            document.getElementById("prerequisiteResult");

        if (!moduleSelect || !checkButton || !result) {
            return;
        }

        checkButton.addEventListener("click", function () {
            const selectedCode = moduleSelect.value;

            result.className = "prerequisite-result show";

            if (!selectedCode) {
                result.classList.add("warning");
                result.textContent = "Please select a module first.";
                return;
            }

            if (selectedCode === "LEVEL5") {
                result.classList.add("info");
                result.textContent =
                    "According to the course information you provided, " +
                    "Level 5 has no module-specific prerequisites listed. " +
                    "Other degree registration and credit requirements " +
                    "may still apply.";
                return;
            }

            const item = requirements[selectedCode];

            if (!item) {
                result.classList.add("warning");
                result.textContent =
                    "Prerequisite information is not available.";
                return;
            }

            // Read module statuses saved by the Semester & Module Planner.
            let savedStatuses = {};

            try {
                savedStatuses = JSON.parse(
                    localStorage.getItem("eduPilotModuleStatuses") || "{}"
                );
            } catch (error) {
                savedStatuses = {};
            }

            const status = savedStatuses[item.prerequisite]
                || "Not Started";

            const satisfied =
                item.acceptedStatuses.includes(status);

            result.classList.add(
                satisfied ? "success" : "warning"
            );

            const heading = document.createElement("strong");
            heading.textContent = satisfied
                ? "Prerequisite recorded as satisfied"
                : "Prerequisite not recorded as satisfied";

            const details = document.createElement("p");
            details.textContent =
                "Selected module: " + item.name +
                " (" + selectedCode + ")";

            const prerequisite = document.createElement("p");
            prerequisite.textContent =
                "Required module: " + item.prerequisiteName +
                " (" + item.prerequisite + ")";

            const recordedStatus = document.createElement("p");
            recordedStatus.textContent =
                "Status in your planner: " + status;

            const category = document.createElement("p");
            category.textContent =
                "OUSL requirement category: " + item.requirementType;

            const note = document.createElement("small");
            note.textContent =
                "This result uses your saved planner status. " +
                "Completed or Exempted is treated as satisfied in this " +
                "prototype. Confirm the official OUSL rules and your " +
                "registration eligibility before registering.";

            result.replaceChildren(
                heading,
                details,
                prerequisite,
                recordedStatus,
                category,
                note
            );
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializePrerequisiteChecker
        );
    } else {
        initializePrerequisiteChecker();
    }
})();