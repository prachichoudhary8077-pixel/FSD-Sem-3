/* =================================
   Smart Campus - JavaScript
   Created by Prachi Choudhary
================================= */
/* ---------- Page Loaded ---------- */
document.addEventListener("DOMContentLoaded", function () {
    console.log("Smart Campus website loaded successfully.");
});
/* ---------- Student Login ---------- */
function studentLogin() {
    const name = document.getElementById("studentName").value;
    const admissionNo = document.getElementById("admissionNo").value;
    if (name === "" || admissionNo === "") {
        alert("Please enter all details.");
        return;
    }
    // Save student information
    localStorage.setItem("studentName", name);
    localStorage.setItem("admissionNo", admissionNo);
    // Open dashboard
    window.location.href = "student-dashboard.html";
}
/* ---------- Logout ---------- */
function logout() {
    localStorage.removeItem("studentName");
    localStorage.removeItem("admissionNo");
    window.location.href = "index.html";
}
/* ---------- Display Student Name ---------- */
function displayStudentName() {
    const name = localStorage.getItem("studentName");
    const studentNameElement =
        document.getElementById("displayStudentName");
    if (studentNameElement && name) {
        studentNameElement.innerText = name;
    }
}
/* ---------- Current Date ---------- */
function showDate() {
    const dateElement =
        document.getElementById("currentDate");
    if (dateElement) {
        const today = new Date();
        dateElement.innerText =
            today.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    }
}
/* ---------- Complaint Submit ---------- */
function submitComplaint() {
    const location =
        document.getElementById("complaintLocation");
    const problem =
        document.getElementById("complaintProblem");
    if (!location || !problem) {
        return;
    }
    if (location.value === "" || problem.value === "") {
        alert("Please fill all complaint details.");
        return;
    }
    const complaint = {
        location: location.value,
        problem: problem.value,
        status: "Submitted",
        date: new Date().toLocaleDateString("en-IN")
    };
    // Get old complaints
    let complaints =
        JSON.parse(localStorage.getItem("complaints")) || [];
    // Add new complaint
    complaints.push(complaint);
    // Save complaint
    localStorage.setItem(
        "complaints",
        JSON.stringify(complaints)
    );
    alert("Complaint submitted successfully!");
    location.value = "";
    problem.value = "";
}
/* ---------- Smart Search ---------- */
function searchCampus() {
    const searchBox =
        document.getElementById("searchBox");
    if (!searchBox) {
        return;
    }
    const searchText =
        searchBox.value.toLowerCase().trim();
    if (searchText === "") {
        alert("Please enter something to search.");
        return;
    }
    if (
        searchText.includes("faculty") ||
        searchText.includes("teacher")
    ) {
        window.location.href = "faculty.html";
    }
    else if (
        searchText.includes("club") ||
        searchText.includes("society")
    ) {
        window.location.href = "clubs.html";
    }
    else if (
        searchText.includes("map") ||
        searchText.includes("library") ||
        searchText.includes("lab") ||
        searchText.includes("classroom")
    ) {
        window.location.href = "campus-map.html";
    }
    else if (
        searchText.includes("complaint") ||
        searchText.includes("problem")
    ) {
        window.location.href = "complaints.html";
    }
    else {
        alert(
            "Sorry! Information not found.\nTry searching Faculty, Club, Library, Lab or Complaint."
        );
    }
}
/* ---------- Initialize Dashboard ---------- */

displayStudentName();
showDate();