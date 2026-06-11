const form = document.getElementById("dataForm");
const table = document.getElementById("dataTable");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");

const exportButton = document.getElementById("exportButton");
const clearButton = document.getElementById("clearButton");
const themeToggle = document.getElementById("themeToggle");

const formTitle = document.getElementById("formTitle");
const saveButton = document.getElementById("saveButton");
const cancelEditButton = document.getElementById("cancelEditButton");

const totalRecords = document.getElementById("totalRecords");
const completedRecords = document.getElementById("completedRecords");
const pendingRecords = document.getElementById("pendingRecords");
const errorRecords = document.getElementById("errorRecords");

let records = JSON.parse(localStorage.getItem("data-entry-records")) || [];
let editingId = null;

records = records.map(record => ({
  id: record.id || crypto.randomUUID(),
  ...record
}));

function saveRecords() {
  localStorage.setItem("data-entry-records", JSON.stringify(records));
}

function getFormData() {
  return {
    fullName: document.getElementById("fullName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    category: document.getElementById("category").value,
    status: document.getElementById("status").value,
    date: document.getElementById("date").value,
    notes: document.getElementById("notes").value.trim()
  };
}

function fillForm(record) {
  document.getElementById("fullName").value = record.fullName;
  document.getElementById("email").value = record.email;
  document.getElementById("phone").value = record.phone;
  document.getElementById("category").value = record.category;
  document.getElementById("status").value = record.status;
  document.getElementById("date").value = record.date;
  document.getElementById("notes").value = record.notes;
}

function resetFormMode() {
  editingId = null;
  form.reset();
  formTitle.textContent = "Add New Data";
  saveButton.textContent = "Save Data";
  cancelEditButton.classList.add("hidden");
}

function updateStats() {
  totalRecords.textContent = records.length;
  completedRecords.textContent = records.filter(record => record.status === "Completed").length;
  pendingRecords.textContent = records.filter(record => record.status === "Pending").length;
  errorRecords.textContent = records.filter(record => record.status === "Error").length;
}

function getFilteredRecords() {
  const keyword = searchInput.value.toLowerCase();
  const selectedStatus = statusFilter.value;
  const selectedCategory = categoryFilter.value;

  return records.filter(record => {
    const matchesKeyword =
      record.fullName.toLowerCase().includes(keyword) ||
      record.email.toLowerCase().includes(keyword) ||
      record.phone.toLowerCase().includes(keyword) ||
      record.category.toLowerCase().includes(keyword) ||
      record.status.toLowerCase().includes(keyword) ||
      record.notes.toLowerCase().includes(keyword);

    const matchesStatus = selectedStatus === "All" || record.status === selectedStatus;
    const matchesCategory = selectedCategory === "All" || record.category === selectedCategory;

    return matchesKeyword && matchesStatus && matchesCategory;
  });
}

function renderRecords() {
  const filteredRecords = getFilteredRecords();
  table.innerHTML = "";

  if (filteredRecords.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="8">No records found.</td>
      </tr>
    `;
    updateStats();
    return;
  }

  filteredRecords.forEach(record => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${record.fullName}</td>
      <td>${record.email}</td>
      <td>${record.phone}</td>
      <td>${record.category}</td>
      <td><span class="badge ${record.status}">${record.status}</span></td>
      <td>${record.date}</td>
      <td>${record.notes || "-"}</td>
      <td>
        <div class="action-buttons">
          <button class="edit-btn" onclick="editRecord('${record.id}')">Edit</button>
          <button class="delete-btn" onclick="deleteRecord('${record.id}')">Delete</button>
        </div>
      </td>
    `;

    table.appendChild(row);
  });

  updateStats();
}

function editRecord(id) {
  const record = records.find(item => item.id === id);

  if (!record) return;

  editingId = id;
  fillForm(record);
  formTitle.textContent = "Edit Data";
  saveButton.textContent = "Update Data";
  cancelEditButton.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteRecord(id) {
  const confirmed = confirm("Delete this record?");

  if (!confirmed) return;

  records = records.filter(record => record.id !== id);
  saveRecords();
  renderRecords();

  if (editingId === id) {
    resetFormMode();
  }
}

function clearAllRecords() {
  if (records.length === 0) {
    alert("No records to clear.");
    return;
  }

  const confirmed = confirm("Clear all records? This action cannot be undone.");

  if (!confirmed) return;

  records = [];
  saveRecords();
  resetFormMode();
  renderRecords();
}

function exportToCSV() {
  if (records.length === 0) {
    alert("No data to export.");
    return;
  }

  const headers = ["Full Name", "Email", "Phone", "Category", "Status", "Date", "Notes"];
  const rows = records.map(record => [
    record.fullName,
    record.email,
    record.phone,
    record.category,
    record.status,
    record.date,
    record.notes
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "data-entry-records.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("data-entry-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

function loadTheme() {
  const savedTheme = localStorage.getItem("data-entry-theme") || "light";
  applyTheme(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const formData = getFormData();

  if (editingId) {
    records = records.map(record => {
      if (record.id === editingId) {
        return { ...record, ...formData };
      }

      return record;
    });
  } else {
    records.push({
      id: crypto.randomUUID(),
      ...formData
    });
  }

  saveRecords();
  resetFormMode();
  renderRecords();
});

cancelEditButton.addEventListener("click", resetFormMode);
searchInput.addEventListener("input", renderRecords);
statusFilter.addEventListener("change", renderRecords);
categoryFilter.addEventListener("change", renderRecords);
exportButton.addEventListener("click", exportToCSV);
clearButton.addEventListener("click", clearAllRecords);
themeToggle.addEventListener("click", toggleTheme);

saveRecords();
loadTheme();
renderRecords();
