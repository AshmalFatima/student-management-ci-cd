
const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const searchInput = document.getElementById("search");
const message = document.getElementById("message");

let students = [];

// Load students from backend
async function loadStudents() {
  try {
    const response = await fetch("/api/students");

    if (!response.ok) throw new Error("Could not load students.");

    students = await response.json();
    displayStudents();
  } catch (error) {
    message.textContent = error.message;
  }
}

// Display students in table
function displayStudents() {
  const search = searchInput.value.toLowerCase();

  const filtered = students.filter(student =>
    student.name.toLowerCase().includes(search) ||
    student.email.toLowerCase().includes(search) ||
    student.department.toLowerCase().includes(search)
  );

  studentList.innerHTML = "";

  filtered.forEach(student => {
    const row = document.createElement("tr");

    [student.id, student.name, student.email, student.department]
      .forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";
    deleteButton.addEventListener("click", () => deleteStudent(student.id));

    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);
    studentList.appendChild(row);
  });
}

// Add student
studentForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const student = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    department: document.getElementById("department").value.trim()
  };

  try {
    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.message);

    message.textContent = result.message;
    studentForm.reset();
    await loadStudents();
  } catch (error) {
    message.textContent = error.message;
  }
});

// Delete student
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    const response = await fetch(`/api/students/${id}`, {
      method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.message);

    message.textContent = result.message;
    await loadStudents();
  } catch (error) {
    message.textContent = error.message;
  }
}

// Search students
searchInput.addEventListener("input", displayStudents);

// Initial load
loadStudents();
