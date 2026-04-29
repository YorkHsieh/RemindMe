let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let completedTasks = JSON.parse(localStorage.getItem("completedTasks")) || [];

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let editingTaskId = null;
let editingIsCompleted = false;

const openAddBtn = document.getElementById("openAddBtn");
const addModal = document.getElementById("addModal");
const closeAddBtn = document.getElementById("closeAddBtn");
const cancelAddBtn = document.getElementById("cancelAddBtn");

const openStudyBtn = document.getElementById("openStudyBtn");
const studyModal = document.getElementById("studyModal");
const closeStudyBtn = document.getElementById("closeStudyBtn");
const cancelStudyBtn = document.getElementById("cancelStudyBtn");
const generateStudyBtn = document.getElementById("generateStudyBtn");

const examNameInput = document.getElementById("examNameInput");
const examDateInput = document.getElementById("examDateInput");
const chapterCountInput = document.getElementById("chapterCountInput");
const chapterLabelInput = document.getElementById("chapterLabelInput");
const confidenceInput = document.getElementById("confidenceInput");
const reviewDaysInput = document.getElementById("reviewDaysInput");
const repeatInput = document.getElementById("repeatInput");

const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const categoryInput = document.getElementById("categoryInput");
const importantInput = document.getElementById("importantInput");
const addBtn = document.getElementById("addBtn");

const completionRate = document.getElementById("completionRate");
const completionCount = document.getElementById("completionCount");
const rewardMessage = document.getElementById("rewardMessage");

const importantList = document.getElementById("importantList");
const todayList = document.getElementById("todayList");
const weekList = document.getElementById("weekList");
const completedList = document.getElementById("completedList");

const calendarTitle = document.getElementById("calendarTitle");
const calendarGrid = document.getElementById("calendarGrid");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDateTasks = document.getElementById("selectedDateTasks");

const editModal = document.getElementById("editModal");
const editTitleInput = document.getElementById("editTitleInput");
const editDateInput = document.getElementById("editDateInput");
const editCategoryInput = document.getElementById("editCategoryInput");
const editImportantInput = document.getElementById("editImportantInput");
const closeEditBtn = document.getElementById("closeEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const saveEditBtn = document.getElementById("saveEditBtn");

openAddBtn.addEventListener("click", openAddModal);
closeAddBtn.addEventListener("click", closeAddModal);
cancelAddBtn.addEventListener("click", closeAddModal);
addBtn.addEventListener("click", addTask);

openStudyBtn.addEventListener("click", openStudyModal);
closeStudyBtn.addEventListener("click", closeStudyModal);
cancelStudyBtn.addEventListener("click", closeStudyModal);
generateStudyBtn.addEventListener("click", generateStudyPlan);

addModal.addEventListener("click", e => {
  if (e.target === addModal) closeAddModal();
});

studyModal.addEventListener("click", e => {
  if (e.target === studyModal) closeStudyModal();
});

document.getElementById("prevMonthBtn").addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
});

document.getElementById("nextMonthBtn").addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
});

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active-page"));

    btn.classList.add("active");
    document.getElementById(btn.dataset.page).classList.add("active-page");
  });
});

closeEditBtn.addEventListener("click", closeEditModal);
cancelEditBtn.addEventListener("click", closeEditModal);
saveEditBtn.addEventListener("click", saveEditChanges);

editModal.addEventListener("click", e => {
  if (e.target === editModal) closeEditModal();
});

function openAddModal() {
  addModal.classList.remove("hidden");
  taskInput.focus();
}

function closeAddModal() {
  addModal.classList.add("hidden");
  taskInput.value = "";
  dateInput.value = "";
  categoryInput.value = "Academic";
  importantInput.checked = false;
  repeatInput.value = "none";
}

function openStudyModal() {
  studyModal.classList.remove("hidden");
  chapterLabelInput.value = chapterLabelInput.value || "Note";
  examNameInput.focus();
}

function closeStudyModal() {
  studyModal.classList.add("hidden");
  examNameInput.value = "";
  examDateInput.value = "";
  chapterCountInput.value = "";
  chapterLabelInput.value = "";
  confidenceInput.value = "3";
  reviewDaysInput.value = "";
}

function addTask() {
  const title = taskInput.value.trim();
  const dueDate = dateInput.value;
  const category = categoryInput.value;
  const important = importantInput.checked;

  if (title === "") {
    alert("先輸入任務名稱啦");
    return;
  }

  const taskData = {
  id: Date.now(),
  title,
  dueDate,
  category,
  important,
  repeat: repeatInput.value,
  completedAt: null
};

  tasks.push(taskData);
  saveTasks();
  closeAddModal();
  renderAll();
}

function generateStudyPlan() {
  const examName = examNameInput.value.trim();
  const examDate = examDateInput.value;
  const chapterCount = Number(chapterCountInput.value);
  const chapterLabel = chapterLabelInput.value.trim() || "Note";
  const confidence = Number(confidenceInput.value);
  const customReviewDays = Number(reviewDaysInput.value);

  if (examName === "") {
    alert("先輸入考試名稱啦");
    return;
  }

  if (!examDate) {
    alert("考試日期不能空白");
    return;
  }

  if (!chapterCount || chapterCount < 1) {
    alert("範圍數量要大於 0");
    return;
  }

  const today = getToday();
  const examDay = new Date(examDate);
  examDay.setHours(0, 0, 0, 0);

  const daysUntilExam = Math.floor((examDay - today) / (1000 * 60 * 60 * 24));

  if (daysUntilExam <= 0) {
    alert("考試日期要在今天之後，不要跟我說你要複習昨天的考試。");
    return;
  }

  let reviewDays;

    if (customReviewDays && customReviewDays > 0) {
      reviewDays = Math.min(customReviewDays, daysUntilExam - 1);
    } else {
      reviewDays = getReviewDays(confidence, daysUntilExam); 
    }
  const studyDaysAvailable = Math.max(daysUntilExam - reviewDays, 1);

  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() + 1);

  const generatedTasks = [];

  for (let chapter = 1; chapter <= chapterCount; chapter++) {
    const dayOffset = Math.floor(((chapter - 1) * studyDaysAvailable) / chapterCount);
    const taskDate = new Date(startDate);
    taskDate.setDate(startDate.getDate() + dayOffset);

    generatedTasks.push({
      id: Date.now() + chapter,
      title: `${examName}：複習 ${chapterLabel} ${chapter}`,
      dueDate: dateToInputString(taskDate),
      category: "Academic",
      important: true,
      completedAt: null
    });
  }

  for (let i = 0; i < reviewDays; i++) {
    const reviewDate = new Date(examDay);
    reviewDate.setDate(examDay.getDate() - reviewDays + i);

    generatedTasks.push({
      id: Date.now() + chapterCount + i + 1,
      title: `${examName}：總複習 ${i + 1}`,
      dueDate: dateToInputString(reviewDate),
      category: "Academic",
      important: true,
      completedAt: null
    });
  }

  generatedTasks.push({
    id: Date.now() + chapterCount + reviewDays + 10,
    title: `${examName}：考試日`,
    dueDate: examDate,
    category: "Academic",
    important: true,
    completedAt: null
  });

  tasks.push(...generatedTasks);
  saveTasks();
  closeStudyModal();
  renderAll();

  alert(`已生成 ${generatedTasks.length} 張讀書卡片。現在沒有藉口了。`);
}

function getReviewDays(confidence, daysUntilExam) {
  let desiredReviewDays;

  if (confidence === 1) {
    desiredReviewDays = 4;
  } else if (confidence === 2) {
    desiredReviewDays = 3;
  } else if (confidence === 3) {
    desiredReviewDays = 2;
  } else {
    desiredReviewDays = 1;
  }

  const maxReviewDays = Math.max(daysUntilExam - 1, 1);
  return Math.min(desiredReviewDays, maxReviewDays);
}

function renderAll() {
  renderHome();
  renderCompleted();
  renderCalendar();
  updateStats();
}

function renderHome() {
  importantList.innerHTML = "";
  todayList.innerHTML = "";
  weekList.innerHTML = "";

  const today = getToday();

  tasks.forEach(task => {
    const diffDays = getDiffDays(task.dueDate, today);

    if (task.important) renderTask(task, importantList);
    if (diffDays === 0) renderTask(task, todayList);
    if (diffDays > 0 && diffDays <= 7) renderTask(task, weekList);
  });

  showEmptyIfNeeded(importantList, "沒有重要事項。");
  showEmptyIfNeeded(todayList, "今天沒有事項。你確定？");
  showEmptyIfNeeded(weekList, "這週沒有即將到期事項。");
}

function renderCompleted() {
  completedList.innerHTML = "";

  completedTasks.forEach(task => renderCompletedTask(task));
  showEmptyIfNeeded(completedList, "還沒有完成事項。");
}

function renderTask(task, targetList) {
  const card = document.createElement("div");
  card.className = "task-card";

  card.innerHTML = `
    <div class="task-top">
      <div class="task-title">${task.important ? "★ " : ""}${task.title}</div>
      <span class="category-tag ${getCategoryColor(task.category)}">${task.category || "General"}</span>
    </div>
    <small>截止日期：${task.dueDate ? formatDate(task.dueDate) : "未設定日期"}</small>
    <div class="task-actions">
      <button class="done-btn">完成</button>
      <button class="edit-btn">編輯</button>
      <button class="delete-btn">刪除</button>
    </div>
  `;

  card.querySelector(".done-btn").addEventListener("click", () => {
    tasks = tasks.filter(t => t.id !== task.id);

    completedTasks.push({
      ...task,
      completedAt: getTodayString()
    });

    if (task.repeat !== "none" && task.dueDate) {
      const nextDate = new Date(task.dueDate);

      if (task.repeat === "weekly") {
        nextDate.setDate(nextDate.getDate() + 7);
      }

      if (task.repeat === "daily") {
        nextDate.setDate(nextDate.getDate() + 1);
      }

      tasks.push({
        ...task,
        id: Date.now() + Math.random(),
        dueDate: dateToInputString(nextDate),
        completedAt: null
      });
    }

    saveTasks();
    saveCompletedTasks();
    renderAll();
  });

  card.querySelector(".edit-btn").addEventListener("click", () => openEditModal(task.id, false));
  card.querySelector(".delete-btn").addEventListener("click", () => deleteTask(task.id, false));

  targetList.appendChild(card);
}

function renderCompletedTask(task) {
  const card = document.createElement("div");
  card.className = "task-card completed-card";

  card.innerHTML = `
    <div class="task-top">
      <div class="task-title">${task.title}</div>
      <span class="category-tag ${getCategoryColor(task.category)}">${task.category || "General"}</span>
    </div>
    <small>
      截止日期：${task.dueDate ? formatDate(task.dueDate) : "未設定日期"}
      ${task.completedAt ? `｜完成：${formatDate(task.completedAt)}` : ""}
    </small>
    <div class="task-actions">
      <button class="edit-btn">編輯</button>
      <button class="delete-btn">刪除</button>
    </div>
  `;

  card.querySelector(".edit-btn").addEventListener("click", () => openEditModal(task.id, true));
  card.querySelector(".delete-btn").addEventListener("click", () => deleteTask(task.id, true));

  completedList.appendChild(card);
}

function openEditModal(id, isCompleted) {
  const list = isCompleted ? completedTasks : tasks;
  const task = list.find(t => t.id === id);
  if (!task) return;

  editingTaskId = id;
  editingIsCompleted = isCompleted;

  editTitleInput.value = task.title || "";
  editDateInput.value = task.dueDate || "";
  editCategoryInput.value = task.category || "Academic";
  editImportantInput.checked = Boolean(task.important);

  editModal.classList.remove("hidden");
}

function closeEditModal() {
  editModal.classList.add("hidden");
  editingTaskId = null;
  editingIsCompleted = false;
}

function saveEditChanges() {
  const list = editingIsCompleted ? completedTasks : tasks;
  const task = list.find(t => t.id === editingTaskId);

  if (!task) return;

  const cleanTitle = editTitleInput.value.trim();

  if (cleanTitle === "") {
    alert("任務名稱不能是空的啦");
    return;
  }

  task.title = cleanTitle;
  task.dueDate = editDateInput.value;
  task.category = editCategoryInput.value;
  task.important = editImportantInput.checked;

  saveTasks();
  saveCompletedTasks();
  closeEditModal();
  renderAll();
}

function deleteTask(id, isCompleted) {
  const yes = confirm("確定刪除？這不是完成，是直接蒸發。");
  if (!yes) return;

  if (isCompleted) {
    completedTasks = completedTasks.filter(t => t.id !== id);
    saveCompletedTasks();
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
  }

  renderAll();
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  calendarTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "calendar-day empty-day";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = toDateString(currentYear, currentMonth, day);
    const dayTasks = tasks.filter(task => task.dueDate === dateString);

    const cell = document.createElement("button");
    cell.className = "calendar-day";
    cell.innerHTML = `
      <span>${day}</span>
      ${dayTasks.length > 0 ? `<small>${dayTasks.length} 件</small>` : ""}
    `;

    if (dateString === getTodayString()) {
      cell.classList.add("today-cell");
    }

    if (dayTasks.length > 0) {
      cell.classList.add("has-task");

      if (dayTasks.length >= 5) {
        cell.classList.add("heavy-day");
      } else if (dayTasks.length >= 3) {
        cell.classList.add("medium-day");
      } else {
        cell.classList.add("light-day");
      }
    }

    cell.addEventListener("click", () => {
      showTasksForDate(dateString);
    });

    calendarGrid.appendChild(cell);
  }
}

function showTasksForDate(dateString) {
  selectedDateTitle.textContent = formatDate(dateString);
  selectedDateTasks.innerHTML = "";

  const dayTasks = tasks.filter(task => task.dueDate === dateString);

  if (dayTasks.length === 0) {
    selectedDateTasks.innerHTML = `<p class="empty-text">這天沒事。難得，先懷疑一下。</p>`;
    return;
  }

  dayTasks.forEach(task => renderTask(task, selectedDateTasks));
}

function updateStats() {
  const todayString = getTodayString();

  const todayActiveTasks = tasks.filter(task => task.dueDate === todayString);
  const todayCompletedTasks = completedTasks.filter(task => {
    const dueToday = task.dueDate === todayString;
    const completedToday = task.completedAt === todayString;
    return dueToday || completedToday;
  });

  const total = todayActiveTasks.length + todayCompletedTasks.length;
  const completed = todayCompletedTasks.length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  completionRate.textContent = `${rate}%`;
  completionCount.textContent = `${completed} / ${total}`;
  rewardMessage.textContent = getRewardMessage(rate, total);
}

function getRewardMessage(rate, total) {
  if (total === 0) return "今天沒有排事項。這是自由，還是你忘記登記？";
  if (rate === 100) return "今天事項全清。可以囂張，但不要太久。";
  if (rate >= 80) return "今日 80% 完成。很猛，先別突然創業。";
  if (rate >= 50) return "今天完成一半了，還行。別滑手機。";
  if (rate >= 25) return "有進度了，至少不是純做夢。";
  return "今天先完成第一件事吧。";
}

function showEmptyIfNeeded(list, message) {
  if (list.children.length === 0) {
    list.innerHTML = `<p class="empty-text">${message}</p>`;
  }
}

function getToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function getTodayString() {
  const today = new Date();
  return toDateString(today.getFullYear(), today.getMonth(), today.getDate());
}

function getDiffDays(dueDate, today) {
  if (!dueDate) return null;

  const taskDate = new Date(dueDate);
  taskDate.setHours(0, 0, 0, 0);

  return (taskDate - today) / (1000 * 60 * 60 * 24);
}

function toDateString(year, month, day) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function dateToInputString(date) {
  return toDateString(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDate(dateString) {
  if (!dateString) return "未設定日期";

  const date = new Date(dateString);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function getCategoryColor(category) {
  switch (category) {
    case "Academic": return "academic-tag";
    case "Personal": return "personal-tag";
    case "Family": return "family-tag";
    case "Project": return "project-tag";
    case "Activity": return "activity-tag";
    default: return "";
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveCompletedTasks() {
  localStorage.setItem("completedTasks", JSON.stringify(completedTasks));
}

renderAll();