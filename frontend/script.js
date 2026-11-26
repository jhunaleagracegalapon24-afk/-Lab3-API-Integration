
const API_URL = "http://127.0.0.1:5000/api/students";

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("search");
const totalStudents = document.getElementById("totalStudents");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let students = [];
let editingId = null;

// Load students from API
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        students = await response.json();
        displayStudents();

    } catch (error) {
        message.textContent = "Cannot connect to API.";
    }
}

// Display student records
function displayStudents() {
    const search = searchInput.value.toLowerCase();

    const filtered = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.course.toLowerCase().includes(search)
    );

    studentTable.innerHTML = "";

    totalStudents.textContent =
        "Total Students: " + students.length;

    filtered.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.course,
            student.year
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editStudent(student.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteStudent(student.id));

        actions.append(editButton, deleteButton);
        row.appendChild(actions);
        studentTable.appendChild(row);
    });
}

// Add or update student
studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        course: document.getElementById("course").value.trim(),
        year: Number(document.getElementById("year").value)
    };

    if (!student.name || !student.course ||
        !Number.isInteger(student.year) || student.year < 1) {
        message.textContent = "Please enter valid student information.";
        return;
    }

    const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        message.textContent = editingId
            ? "Student updated successfully!"
            : "Student added successfully!";

        resetForm();
        await loadStudents();

    } catch (error) {
        message.textContent = error.message;
    }
});

// Edit student
function editStudent(id) {
    const student = students.find(s => s.id === id);

    if (!student) return;

    editingId = id;

    document.getElementById("name").value = student.name;
    document.getElementById("course").value = student.course;
    document.getElementById("year").value = student.year;

    submitBtn.textContent = "Update Student";
    cancelBtn.hidden = false;
}

// Delete student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete student");
        }

        message.textContent = "Student deleted successfully!";
        await loadStudents();

    } catch (error) {
        message.textContent = error.message;
    }
}

// Reset form
function resetForm() {
    studentForm.reset();
    editingId = null;
    submitBtn.textContent = "Add Student";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);

searchInput.addEventListener("input", displayStudents);

// Load records when page opens
loadStudents();
