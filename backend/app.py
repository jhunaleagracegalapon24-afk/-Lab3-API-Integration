
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Sample student records
students = [
    {
        "id": 1,
        "name": "Juan Dela Cruz",
        "course": "BSIT",
        "year": 1
    },
    {
        "id": 2,
        "name": "Maria Santos",
        "course": "BSCS",
        "year": 2
    }
]

# Home route
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to Student Course API!",
        "status": "API is running"
    })

# Get all students
@app.route("/api/students", methods=["GET"])
def get_students():
    return jsonify(students)

# Get one student
@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):
    student = next(
        (s for s in students if s["id"] == student_id),
        None
    )

    if student is None:
        return jsonify({"error": "Student not found"}), 404

    return jsonify(student)

# Add a student
@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json()

    if not data or not all(
        key in data for key in ["name", "course", "year"]
    ):
        return jsonify({"error": "Missing student information"}), 400

    new_student = {
        "id": max([s["id"] for s in students], default=0) + 1,
        "name": data["name"],
        "course": data["course"],
        "year": data["year"]
    }

    students.append(new_student)

    return jsonify(new_student), 201

# Update a student
@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    student = next(
        (s for s in students if s["id"] == student_id),
        None
    )

    if student is None:
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json() or {}

    student["name"] = data.get("name", student["name"])
    student["course"] = data.get("course", student["course"])
    student["year"] = data.get("year", student["year"])

    return jsonify(student)

# Delete a student
@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    student = next(
        (s for s in students if s["id"] == student_id),
        None
    )

    if student is None:
        return jsonify({"error": "Student not found"}), 404

    students.remove(student)

    return jsonify({"message": "Student deleted successfully"})

if __name__ == "__main__":
    app.run(debug=True)
