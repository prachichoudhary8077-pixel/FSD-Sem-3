// Login Page
let loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        window.location.href = "quiz.html";

    });
}


// Quiz Page
let quizForm = document.getElementById("quizForm");

if (quizForm) {

    quizForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let answers = {
            q1: "a",
            q2: "b",
            q3: "b",
            q4: "c",
            q5: "a"
        };

        let score = 0;

        for (let question in answers) {

            let selected = document.querySelector(
                'input[name="' + question + '"]:checked'
            );

            if (selected && selected.value == answers[question]) {
                score++;
            }
        }

        localStorage.setItem("score", score);

        window.location.href = "result.html";

    });
}


// Result Page
let message = document.getElementById("message");
let score = document.getElementById("score");

if (message) {

    let result = localStorage.getItem("score");

    if (result !== null) {

        message.innerText = "Your Quiz is Submitted Successfully!";
        score.innerText = "Your Score: " + result + " / 5";

    } else {

        message.innerText = "Quiz Not Submitted";

    }
}

