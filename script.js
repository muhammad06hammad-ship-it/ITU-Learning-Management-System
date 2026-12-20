// =====================================
// ITU LEARNHUB - FIREBASE FIRESTORE JS
// =====================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBt2Q4fR-tnRJ1P4Ng-cKBRjXduACPpyXE",
    authDomain: "itu-learnhub.firebaseapp.com",
    projectId: "itu-learnhub",
    storageBucket: "itu-learnhub.firebasestorage.app",
    messagingSenderId: "315062581075",
    appId: "1:315062581075:web:f1d383396f392c528613a6",
    measurementId: "G-XEVRZ6KQNK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const appContainer = document.getElementById("app");

let courses = [];
let assignments = [];

// =====================================
// HELPER FUNCTIONS
// =====================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

async function loadAllData() {
    const [coursesSnap, assignmentsSnap] = await Promise.all([
        getDocs(collection(db, "courses")),
        getDocs(collection(db, "assignments"))
    ]);

    courses = coursesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    assignments = assignmentsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// =====================================
// COMMON PAGE LAYOUT
// =====================================

function renderPage(title, content, activePage) {
    appContainer.innerHTML = `
        <div class="dashboard">
            <aside class="sidebar">
                <div class="logo">ITU <span>LearnHub</span></div>
                <p>Main Menu</p>
                <nav>
                    <button class="${activePage === "dashboard" ? "active" : ""}"
                        onclick="showDashboard()">
                        Dashboard
                    </button>
                    <button class="${activePage === "courses" ? "active" : ""}"
                        onclick="showCourses()">
                        Courses
                    </button>
                    <button class="${activePage === "assignments" ? "active" : ""}"
                        onclick="showAssignments()">
                        Assignments
                    </button>
                </nav>
            </aside>
            <main class="main-content">
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <p>ITU Learning Management System</p>
                    </div>
                </div>
                ${content}
            </main>
        </div>
    `;
}

// =====================================
// DASHBOARD
// =====================================

async function showDashboard() {
    await loadAllData();

    const completedCount = assignments.filter(a => a.completed).length;
    const pendingCount = assignments.filter(a => !a.completed).length;

    const content = `
        <div class="stats-container">
            <div class="card">
                <h3>Total Courses</h3>
                <h2>${courses.length}</h2>
            </div>
            <div class="card">
                <h3>Total Assignments</h3>
                <h2>${assignments.length}</h2>
            </div>
            <div class="card">
                <h3>Pending Assignments</h3>
                <h2>${pendingCount}</h2>
            </div>
        </div>

        <h2 class="section-title">Available Courses</h2>
        <div class="courses-container">
            ${courses.length === 0
                ? `<p class="empty-message">No courses available.</p>`
                : courses.map(course => `
                    <div class="course-card">
                        <h3>${escapeHTML(course.name)}</h3>
                        <p class="course-code">${escapeHTML(course.code)}</p>
                        <p>Instructor: ${escapeHTML(course.instructor)}</p>
                        <p>${escapeHTML(course.description)}</p>
                        <button class="btn" onclick="showCourseDetails('${course.id}')">
                            View Details
                        </button>
                    </div>
                `).join("")
            }
        </div>

        <br>
        <h2 class="section-title">Assignment Overview</h2>
        <div class="card">
            <h3>Completed Assignments</h3>
            <h2>${completedCount}</h2>
            <br>
            <button class="btn" onclick="showAssignments()">
                View All Assignments
            </button>
        </div>
    `;

    renderPage("Student Dashboard", content, "dashboard");
}

// =====================================
// SHOW ALL COURSES
// =====================================

async function showCourses() {
    await loadAllData();

    const content = `
        <button class="btn" onclick="showAddCourse()">
            + Add New Course
        </button>
        <br><br>
        <div class="courses-container">
            ${courses.length === 0
                ? `<p class="empty-message">No courses added yet.</p>`
                : courses.map(course => `
                    <div class="course-card">
                        <h3>${escapeHTML(course.name)}</h3>
                        <p class="course-code">${escapeHTML(course.code)}</p>
                        <p>Instructor: ${escapeHTML(course.instructor)}</p>
                        <p>${escapeHTML(course.description)}</p>
                        <button class="btn" onclick="showCourseDetails('${course.id}')">
                            View Details
                        </button>
                        <button class="btn btn-secondary" onclick="showEditCourse('${course.id}')">
                            Edit
                        </button>
                        <button class="btn btn-danger" onclick="deleteCourse('${course.id}')">
                            Delete
                        </button>
                    </div>
                `).join("")
            }
        </div>
    `;

    renderPage("All Courses", content, "courses");
}

// =====================================
// ADD COURSE FORM
// =====================================

function showAddCourse() {
    const content = `
        <div class="form-container">
            <h2>Add New Course</h2>
            <form id="courseForm" onsubmit="saveCourse(event)">
                <label>Course Name</label>
                <input type="text" id="courseName" placeholder="Enter course name" required>

                <label>Course Code</label>
                <input type="text" id="courseCode" placeholder="Enter course code" required>

                <label>Instructor Name</label>
                <input type="text" id="instructor" placeholder="Enter instructor name" required>

                <label>Course Description</label>
                <textarea id="description" placeholder="Enter course description" required></textarea>

                <button type="submit" class="btn">Save Course</button>
                <button type="button" class="btn btn-secondary" onclick="showCourses()">Cancel</button>
            </form>
        </div>
    `;

    renderPage("Add New Course", content, "courses");
}

// =====================================
// SAVE NEW COURSE
// =====================================

async function saveCourse(event) {
    event.preventDefault();

    const name = document.getElementById("courseName").value.trim();
    const code = document.getElementById("courseCode").value.trim();
    const instructor = document.getElementById("instructor").value.trim();
    const description = document.getElementById("description").value.trim();

    await loadAllData();
    const alreadyExists = courses.some(
        course => String(course.code || "").toLowerCase() === code.toLowerCase()
    );

    if (alreadyExists) {
        alert("This course code already exists!");
        return;
    }

    await addDoc(collection(db, "courses"), {
        name,
        code,
        instructor,
        description
    });

    alert("Course added successfully!");
    await showCourses();
}

// =====================================
// EDIT COURSE FORM
// =====================================

function showEditCourse(id) {
    const course = courses.find(c => c.id === id);
    if (!course) return;

    const content = `
        <div class="form-container">
            <h2>Edit Course</h2>
            <form id="editCourseForm" onsubmit="updateCourse(event, '${course.id}')">
                <label>Course Name</label>
                <input type="text" id="courseName" value="${escapeHTML(course.name)}" required>

                <label>Course Code</label>
                <input type="text" id="courseCode" value="${escapeHTML(course.code)}" required>

                <label>Instructor Name</label>
                <input type="text" id="instructor" value="${escapeHTML(course.instructor)}" required>

                <label>Course Description</label>
                <textarea id="description" required>${escapeHTML(course.description)}</textarea>

                <button type="submit" class="btn">Update Course</button>
                <button type="button" class="btn btn-secondary" onclick="showCourses()">Cancel</button>
            </form>
        </div>
    `;

    renderPage("Edit Course", content, "courses");
}

// =====================================
// UPDATE COURSE
// =====================================

async function updateCourse(event, id) {
    event.preventDefault();

    const name = document.getElementById("courseName").value.trim();
    const code = document.getElementById("courseCode").value.trim();
    const instructor = document.getElementById("instructor").value.trim();
    const description = document.getElementById("description").value.trim();

    const duplicate = courses.some(
        c => c.id !== id && String(c.code || "").toLowerCase() === code.toLowerCase()
    );

    if (duplicate) {
        alert("This course code is already used!");
        return;
    }

    await updateDoc(doc(db, "courses", id), {
        name,
        code,
        instructor,
        description
    });

    alert("Course updated successfully!");
    await showCourses();
}

// =====================================
// DELETE COURSE
// =====================================

async function deleteCourse(id) {
    const confirmDelete = confirm("Are you sure you want to delete this course?");
    if (!confirmDelete) return;

    const q = query(collection(db, "assignments"), where("courseId", "==", id));
    const snap = await getDocs(q);
    await Promise.all(snap.docs.map(d => deleteDoc(doc(db, "assignments", d.id))));

    await deleteDoc(doc(db, "courses", id));

    alert("Course deleted successfully!");
    await showCourses();
}

// =====================================
// COURSE DETAILS
// =====================================

async function showCourseDetails(id) {
    await loadAllData();

    const course = courses.find(c => c.id === id);
    if (!course) return;

    const courseAssignments = assignments.filter(a => a.courseId === id);

    const content = `
        <button class="btn btn-secondary" onclick="showCourses()">Back to Courses</button>
        <div class="details-box">
            <h2>${escapeHTML(course.name)}</h2>
            <p><strong>Course Code:</strong> ${escapeHTML(course.code)}</p>
            <p><strong>Instructor:</strong> ${escapeHTML(course.instructor)}</p>
            <p><strong>Description:</strong> ${escapeHTML(course.description)}</p>
            <button class="btn" onclick="showAddAssignment('${course.id}')">
                + Add Assignment
            </button>
        </div>

        <h2 class="section-title">Course Assignments</h2>
        ${courseAssignments.length === 0
            ? `<p class="empty-message">No assignments for this course.</p>`
            : courseAssignments.map(a => `
                <div class="assignment-card">
                    <h3>${escapeHTML(a.title)}</h3>
                    <p>${escapeHTML(a.description)}</p>
                    <p>Deadline: ${escapeHTML(a.deadline)}</p>
                    <span class="status ${a.completed ? "completed" : "pending"}">
                        ${a.completed ? "Completed" : "Pending"}
                    </span>
                </div>
            `).join("")
        }
    `;

    renderPage("Course Details", content, "courses");
}

// =====================================
// SHOW ALL ASSIGNMENTS
// =====================================

async function showAssignments() {
    await loadAllData();

    const content = `
        <button class="btn" onclick="showAddAssignment()">+ Add New Assignment</button>
        <br><br>
        ${assignments.length === 0
            ? `<p class="empty-message">No assignments available.</p>`
            : assignments.map(a => {
                const course = courses.find(c => c.id === a.courseId);
                return `
                    <div class="assignment-card">
                        <h3>${escapeHTML(a.title)}</h3>
                        <p>Course: ${course ? escapeHTML(course.name) : "Unknown"}</p>
                        <p>${escapeHTML(a.description)}</p>
                        <p>Deadline: ${escapeHTML(a.deadline)}</p>
                        <span class="status ${a.completed ? "completed" : "pending"}">
                            ${a.completed ? "Completed" : "Pending"}
                        </span>
                        ${!a.completed ? `
                            <br>
                            <button class="btn btn-success" onclick="markCompleted('${a.id}')">
                                Mark Completed
                            </button>
                        ` : ""}
                    </div>
                `;
            }).join("")
        }
    `;

    renderPage("All Assignments", content, "assignments");
}

// =====================================
// ADD ASSIGNMENT FORM
// =====================================

async function showAddAssignment(selectedCourseId = "") {
    if (courses.length === 0) {
        await loadAllData();
    }

    if (courses.length === 0) {
        alert("Please add a course before creating an assignment.");
        await showCourses();
        return;
    }

    const content = `
        <div class="form-container">
            <h2>Add New Assignment</h2>
            <form id="assignmentForm" onsubmit="saveAssignment(event)">
                <label>Assignment Title</label>
                <input type="text" id="assignmentTitle" placeholder="Enter assignment title" required>

                <label>Select Course</label>
                <select id="assignmentCourse" required>
                    <option value="">Select a course</option>
                    ${courses.map(course => `
                        <option value="${course.id}" ${selectedCourseId === course.id ? "selected" : ""}>
                            ${escapeHTML(course.name)} (${escapeHTML(course.code)})
                        </option>
                    `).join("")}
                </select>

                <label>Description</label>
                <textarea id="assignmentDescription" placeholder="Enter assignment details" required></textarea>

                <label>Deadline</label>
                <input type="date" id="assignmentDeadline" required>

                <button type="submit" class="btn">Save Assignment</button>
                <button type="button" class="btn btn-secondary" onclick="showAssignments()">Cancel</button>
            </form>
        </div>
    `;

    renderPage("Add Assignment", content, "assignments");
}

// =====================================
// SAVE ASSIGNMENT
// =====================================

async function saveAssignment(event) {
    event.preventDefault();

    const title = document.getElementById("assignmentTitle").value.trim();
    const courseId = document.getElementById("assignmentCourse").value;
    const description = document.getElementById("assignmentDescription").value.trim();
    const deadline = document.getElementById("assignmentDeadline").value;

    await addDoc(collection(db, "assignments"), {
        title,
        courseId,
        description,
        deadline,
        completed: false
    });

    alert("Assignment added successfully!");
    await showAssignments();
}

// =====================================
// MARK ASSIGNMENT COMPLETED
// =====================================

async function markCompleted(id) {
    await updateDoc(doc(db, "assignments", id), { completed: true });
    alert("Assignment marked as completed!");
    await showAssignments();
}

// =====================================
// MAKE FUNCTIONS AVAILABLE TO HTML
// =====================================

window.showDashboard = showDashboard;
window.showCourses = showCourses;
window.showAddCourse = showAddCourse;
window.saveCourse = saveCourse;
window.showEditCourse = showEditCourse;
window.updateCourse = updateCourse;
window.deleteCourse = deleteCourse;
window.showCourseDetails = showCourseDetails;
window.showAssignments = showAssignments;
window.showAddAssignment = showAddAssignment;
window.saveAssignment = saveAssignment;
window.markCompleted = markCompleted;

// =====================================
// START APPLICATION
// =====================================

showDashboard();