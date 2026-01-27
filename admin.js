/**********************
 * BASIC ADMIN AUTH
 * (Frontend-only safe)
 **********************/
const ADMIN_KEY = "MCQ_ADMIN_AUTH_v1";

/**********************
 * CHECK LOGIN STATUS
 **********************/
document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem(ADMIN_KEY) === "true") {
        showAdminPanel();
    }
});

/**********************
 * LOGIN
 **********************/
function adminLogin() {
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();

    if (!user || !pass) {
        alert("Enter username and password");
        return;
    }

    // Simple check (can be improved with hash)
    if (user === "admin" && pass === "admin123") {
        sessionStorage.setItem(ADMIN_KEY, "true");
        showAdminPanel();
    } else {
        alert("❌ Invalid credentials");
    }
}

/**********************
 * SHOW PANEL
 **********************/
function showAdminPanel() {
    document.getElementById("loginArea").style.display = "none";
    document.getElementById("adminArea").style.display = "block";
    loadQuestions();
}

/**********************
 * LOGOUT
 **********************/
function adminLogout() {
    sessionStorage.removeItem(ADMIN_KEY);
    location.reload();
}

/**********************
 * ADD / UPDATE QUESTION
 **********************/
let editMode = null; // { lang, index }

function addQuestion() {
    const lang = document.getElementById("lang").value;
    const qText = document.getElementById("question").value.trim();

    const options = [
        document.getElementById("opt1").value.trim(),
        document.getElementById("opt2").value.trim(),
        document.getElementById("opt3").value.trim(),
        document.getElementById("opt4").value.trim()
    ];

    const answer = parseInt(document.getElementById("answer").value, 10);

    if (!qText || options.includes("")) {
        alert("Fill all fields");
        return;
    }

    const data = JSON.parse(localStorage.getItem("adminQuestions")) || { bn: [], en: [] };

    if (editMode) {
        data[editMode.lang][editMode.index] = { q: qText, options, answer };
        editMode = null;
        showMsg("✅ Question Updated");
    } else {
        data[lang].push({ q: qText, options, answer });
        showMsg("✅ Question Added");
    }

    localStorage.setItem("adminQuestions", JSON.stringify(data));
    clearForm();
    loadQuestions();
}

/**********************
 * CLEAR FORM
 **********************/
function clearForm() {
    ["question", "opt1", "opt2", "opt3", "opt4"].forEach(id => {
        document.getElementById(id).value = "";
    });
    document.getElementById("answer").value = "0";
}

/**********************
 * LOAD QUESTIONS
 **********************/
function loadQuestions() {
    const lang = document.getElementById("viewLang").value;
    const listDiv = document.getElementById("questionList");

    const data = JSON.parse(localStorage.getItem("adminQuestions")) || { bn: [], en: [] };
    listDiv.innerHTML = "";

    if (!data[lang] || data[lang].length === 0) {
        listDiv.innerHTML = "<p>No questions found.</p>";
        return;
    }

    data[lang].forEach((item, index) => {
        listDiv.innerHTML += `
            <div style="border:1px solid #ccc; padding:10px; margin:10px 0;">
                <p><strong>Q:</strong> ${item.q}</p>
                <p>A) ${item.options[0]}</p>
                <p>B) ${item.options[1]}</p>
                <p>C) ${item.options[2]}</p>
                <p>D) ${item.options[3]}</p>
                <p><strong>Answer:</strong> Option ${item.answer + 1}</p>
                <button onclick="editQuestion('${lang}', ${index})">Edit</button>
                <button onclick="deleteQuestion('${lang}', ${index})">Delete</button>
            </div>
        `;
    });
}

/**********************
 * DELETE QUESTION
 **********************/
function deleteQuestion(lang, index) {
    if (!confirm("Delete this question?")) return;

    const data = JSON.parse(localStorage.getItem("adminQuestions")) || { bn: [], en: [] };
    data[lang].splice(index, 1);
    localStorage.setItem("adminQuestions", JSON.stringify(data));
    loadQuestions();
}

/**********************
 * EDIT QUESTION
 **********************/
function editQuestion(lang, index) {
    const data = JSON.parse(localStorage.getItem("adminQuestions")) || { bn: [], en: [] };
    const q = data[lang][index];
    if (!q) return;

    document.getElementById("lang").value = lang;
    document.getElementById("question").value = q.q;
    document.getElementById("opt1").value = q.options[0];
    document.getElementById("opt2").value = q.options[1];
    document.getElementById("opt3").value = q.options[2];
    document.getElementById("opt4").value = q.options[3];
    document.getElementById("answer").value = q.answer;

    editMode = { lang, index };
    showMsg("✏ Edit mode enabled");
}

/**********************
 * STUDENT RESULTS
 **********************/
function loadResults() {
    const data = JSON.parse(localStorage.getItem("studentResults")) || [];
    const tableDiv = document.getElementById("resultTable");

    if (!data.length) {
        tableDiv.innerHTML = "<p>No results found.</p>";
        return;
    }

    let html = `
        <table>
            <tr>
                <th>#</th>
                <th>Name</th>
                <th>ID</th>
                <th>Score</th>
                <th>%</th>
                <th>Grade</th>
                <th>Result</th>
                <th>Date</th>
                <th>Action</th>
            </tr>
    `;

    data.forEach((r, i) => {
        html += `
            <tr>
                <td>${i + 1}</td>
                <td>${r.name}</td>
                <td>${r.id}</td>
                <td>${r.score}/${r.total}</td>
                <td>${r.percentage}</td>
                <td>${r.grade}</td>
                <td>${r.result}</td>
                <td>${r.date}</td>
                <td><button onclick="deleteResult(${i})">Delete</button></td>
            </tr>
        `;
    });

    html += "</table>";
    tableDiv.innerHTML = html;
}

function deleteResult(index) {
    if (!confirm("Delete this result?")) return;

    const data = JSON.parse(localStorage.getItem("studentResults")) || [];
    data.splice(index, 1);
    localStorage.setItem("studentResults", JSON.stringify(data));
    loadResults();
}

/**********************
 * CERTIFICATE VERIFY
 **********************/
function verifyCertificate() {
    const id = document.getElementById("verifyId").value.trim();
    const box = document.getElementById("verifyResult");

    if (!/^\d{6}$/.test(id)) {
        box.innerHTML = "<p style='color:red'>❌ Invalid ID format</p>";
        return;
    }

    const results = JSON.parse(localStorage.getItem("studentResults")) || [];
    const student = results.find(r => r.id === id && r.result === "PASS");

    if (!student) {
        box.innerHTML = "<p style='color:red;font-weight:bold'>❌ Certificate NOT Valid</p>";
        return;
    }

    box.innerHTML = `
        <div style="background:#f4f6ff;padding:12px;border-radius:8px;margin-top:10px">
            <h4 style="color:green;">✅ Certificate Verified</h4>
            <p><strong>Name:</strong> ${student.name}</p>
            <p><strong>ID:</strong> ${student.id}</p>
            <p><strong>Score:</strong> ${student.score} / ${student.total}</p>
            <p><strong>Percentage:</strong> ${student.percentage}%</p>
            <p><strong>Grade:</strong> ${student.grade}</p>
            <p><strong>Date:</strong> ${student.date}</p>
        </div>
    `;
}

/**********************
 * HELPER
 **********************/
function showMsg(text) {
    const msg = document.getElementById("msg");
    msg.innerText = text;
    setTimeout(() => msg.innerText = "", 3000);
}
