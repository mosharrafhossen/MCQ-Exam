/**********************
 * STUDENT LOGIN
 **********************/
function login() {
    const name = document.getElementById("username").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const lang = document.getElementById("language").value;

    if (!name) {
        alert("Enter your name");
        return;
    }

    if (!/^\d{6}$/.test(id)) {
        alert("ID Card Number must be exactly 6 digits");
        return;
    }

    // Duplicate ID check
    const results = JSON.parse(localStorage.getItem("studentResults")) || [];
    const alreadyExists = results.some(r => r.id === id);

    if (alreadyExists) {
        if (!confirm("This ID already exists. Do you want to overwrite previous result?")) {
            return;
        }
    }

    localStorage.setItem("username", name);
    localStorage.setItem("studentId", id);
    localStorage.setItem("language", lang);

    window.location.href = "quiz.html";
}

/**********************
 * QUESTIONS (DEFAULT + ADMIN)
 **********************/
const defaultQuestions = {
    bn: [
        {
            q: "বাংলাদেশের রাজধানী কী?",
            options: ["ঢাকা", "চট্টগ্রাম", "রাজশাহী", "খুলনা"],
            answer: 0
        },
        {
            q: "বাংলাদেশের জাতীয় ফুল কোনটি?",
            options: ["শাপলা", "গোলাপ", "রজনীগন্ধা", "সূর্যমুখী"],
            answer: 0
        },
        {
            q: "বাংলাদেশের জাতীয় পাখি কী?",
            options: ["ময়না", "দোয়েল", "কাক", "চড়ুই"],
            answer: 1
        },
        {
            q: "বাংলাদেশের স্বাধীনতা দিবস কবে?",
            options: ["১৬ ডিসেম্বর", "২৬ মার্চ", "২১ ফেব্রুয়ারি", "৭ মার্চ"],
            answer: 1
        },
        {
            q: "বাংলাদেশের জাতীয় ফল কোনটি?",
            options: ["আম", "কাঁঠাল", "কলা", "লিচু"],
            answer: 1
        },
        {
            q: "বাংলাদেশের মুদ্রার নাম কী?",
            options: ["রুপি", "ডলার", "টাকা", "দিনার"],
            answer: 2
        },
        {
            q: "বাংলাদেশের জাতীয় ভাষা কী?",
            options: ["হিন্দি", "উর্দু", "ইংরেজি", "বাংলা"],
            answer: 3
        },
        {
            q: "বাংলাদেশের জাতীয় সংগীতের রচয়িতা কে?",
            options: ["কাজী নজরুল ইসলাম", "জসীম উদ্দীন", "রবীন্দ্রনাথ ঠাকুর", "লালন ফকির"],
            answer: 2
        },
        {
            q: "বাংলাদেশের পতাকার রঙ কয়টি?",
            options: ["১টি", "২টি", "৩টি", "৪টি"],
            answer: 1
        },
        {
            q: "বাংলাদেশের জাতীয় স্মৃতিসৌধ কোথায় অবস্থিত?",
            options: ["ঢাকা", "সাভার", "চট্টগ্রাম", "রাজশাহী"],
            answer: 1
        }
    ],

    en: [
        {
            q: "Capital of Bangladesh?",
            options: ["Dhaka", "Chittagong", "Khulna", "Rajshahi"],
            answer: 0
        },
        {
            q: "National flower of Bangladesh?",
            options: ["Rose", "Water Lily", "Sunflower", "Tulip"],
            answer: 1
        },
        {
            q: "National bird of Bangladesh?",
            options: ["Crow", "Magpie Robin", "Parrot", "Sparrow"],
            answer: 1
        },
        {
            q: "Independence Day of Bangladesh?",
            options: ["16 December", "21 February", "26 March", "7 March"],
            answer: 2
        },
        {
            q: "National fruit of Bangladesh?",
            options: ["Mango", "Banana", "Jackfruit", "Litchi"],
            answer: 2
        },
        {
            q: "Currency of Bangladesh?",
            options: ["Rupee", "Taka", "Dollar", "Dinar"],
            answer: 1
        },
        {
            q: "National language of Bangladesh?",
            options: ["English", "Urdu", "Hindi", "Bengali"],
            answer: 3
        },
        {
            q: "Who wrote the national anthem of Bangladesh?",
            options: ["Kazi Nazrul Islam", "Rabindranath Tagore", "Jasimuddin", "Lalon Fakir"],
            answer: 1
        },
        {
            q: "How many colors are there in the flag of Bangladesh?",
            options: ["One", "Two", "Three", "Four"],
            answer: 1
        },
        {
            q: "Where is the National Martyrs' Memorial located?",
            options: ["Dhaka", "Savar", "Khulna", "Sylhet"],
            answer: 1
        }
    ]
};


const storedAdminQuestions = JSON.parse(localStorage.getItem("adminQuestions")) || {};

const questions = {
    bn: (storedAdminQuestions.bn && storedAdminQuestions.bn.length)
        ? storedAdminQuestions.bn
        : defaultQuestions.bn,

    en: (storedAdminQuestions.en && storedAdminQuestions.en.length)
        ? storedAdminQuestions.en
        : defaultQuestions.en
};


/**********************
 * QUIZ VARIABLES
 **********************/
let index = 0;
let score = 0;
let time = 30;
let timer = null;
let quizFinished = false;

/**********************
 * LOAD QUIZ
 **********************/
if (window.location.pathname.includes("quiz.html")) {
    const name = localStorage.getItem("username");
    const lang = localStorage.getItem("language");

    if (!name || !lang) {
        window.location.href = "index.html";
    } else {
        document.getElementById("welcome").innerText = "Welcome, " + name;

        // Safety: no question
        if (!questions[lang] || questions[lang].length === 0) {
            alert("No questions available. Please contact admin.");
            window.location.href = "index.html";
        } else {
            loadQuestion(lang);
            startTimer();
        }
    }
}

/**********************
 * LOAD QUESTION
 **********************/
function loadQuestion(lang) {
    const q = questions[lang][index];
    if (!q) return;

    document.getElementById("question").innerText = q.q;
    document.getElementById("time").innerText = time;

    const optionDiv = document.getElementById("options");
    optionDiv.innerHTML = "";

    q.options.forEach((opt, i) => {
        const btn = document.createElement("div");
        btn.className = "option";
        btn.innerText = opt;

        btn.onclick = () => {
            if (quizFinished) return;
            clearInterval(timer);
            checkAnswer(i, lang);
        };

        optionDiv.appendChild(btn);
    });
}

/**********************
 * CHECK ANSWER
 **********************/
function checkAnswer(selected, lang) {
    if (selected === questions[lang][index].answer) {
        score++;
        document.getElementById("score").innerText = score;
    }
    nextQuestion();
}

/**********************
 * NEXT QUESTION
 **********************/
function nextQuestion() {
    index++;
    time = 30;

    const lang = localStorage.getItem("language");
    const total = questions[lang].length;

    if (index < total) {
        loadQuestion(lang);
        startTimer();
    } else {
        finishQuiz(lang, total);
    }
}

/**********************
 * FINISH QUIZ
 **********************/
function finishQuiz(lang, total) {
    if (quizFinished) return;
    quizFinished = true;

    clearInterval(timer);

    const percentage = Math.round((score / total) * 100);
    let grade = "F";
    let result = "FAIL";

    if (percentage >= 80) {
        grade = "A+";
        result = "PASS";
    } else if (percentage >= 70) {
        grade = "A";
        result = "PASS";
    } else if (percentage >= 50) {
        grade = "B";
        result = "PASS";
    }

    // Remove old result of same ID
    let results = JSON.parse(localStorage.getItem("studentResults")) || [];
    results = results.filter(r => r.id !== localStorage.getItem("studentId"));

    results.push({
        name: localStorage.getItem("username"),
        id: localStorage.getItem("studentId"),
        score,
        total,
        percentage,
        grade,
        result,
        date: new Date().toLocaleString()
    });

    localStorage.setItem("studentResults", JSON.stringify(results));

    localStorage.setItem("finalScore", score);
    localStorage.setItem("totalQuestions", total);
    localStorage.setItem("percentage", percentage);
    localStorage.setItem("grade", grade);
    localStorage.setItem("result", result);

    const box = document.querySelector(".container");

    box.innerHTML = `
        <h2>${result === "PASS" ? "🎉 Congratulations!" : "❌ Sorry!"}</h2>
        <p>Name: ${localStorage.getItem("username")}</p>
        <p>ID: ${localStorage.getItem("studentId")}</p>
        <p>Score: ${score} / ${total}</p>
        <p>Percentage: ${percentage}%</p>
        <p>Grade: <strong>${grade}</strong></p>
        ${result === "PASS"
            ? `<button onclick="viewCertificate()">View Certificate</button>`
            : `<p>❗ Minimum 50% required to pass</p>`
        }
    `;
}

/**********************
 * TIMER
 **********************/
function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        time--;
        document.getElementById("time").innerText = time;

        if (time <= 0) {
            clearInterval(timer);
            nextQuestion();
        }
    }, 1000);
}

/**********************
 * CERTIFICATE
 **********************/
function viewCertificate() {
    window.location.href = "certificate.html";
}
