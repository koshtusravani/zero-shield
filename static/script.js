const chatBox = document.getElementById("chat-box");
    const userInput = document.getElementById("user-input");

    let step = 0;
    let userInputs = {};
    let questions = [
      { key: "Packet Length", question: "Enter the packet length (numeric):" },
      { key: "Anomaly Scores", question: "Enter the anomaly score (0-100):" },
      { key: "DayOfWeek", question: "Day of the week (0=Monday, 6=Sunday):" },
      { key: "Protocol", question: "Protocol (TCP / UDP):" },
      { key: "Packet Type", question: "Packet Type (Data / Control):"},
      { key: "Traffic Type", question: "Traffic Type (DNS / HTTP / FTP):"},
      { key: "Attack Type", question: "Attack Type (Intrusion / Malware):" },
      { key: "Alerts/Warnings", question: "Are there alerts? (yes / no):" },
      { key: "Malware Indicators", question: "Malware detection status (No Detection / Detected):" },
      { key: "Action Taken", question: "Action Taken (Logged / Ignored / Blocked):" },
    ];

    function sendMessage() {
      const input = userInput.value.trim();
      if (input === "") return;

      appendMessage("user", input);
      userInput.value = "";

      if (step === 0 && input.toLowerCase() === "yes") {
        appendMessage("bot", questions[step].question);
        step++;
      } else if (step === 0 && input.toLowerCase() === "no") {
        appendMessage("bot", "Okay, let me know when you're ready!");
      } else if (step > 0 && step <= questions.length) {
        const currentQuestion = questions[step - 1];
        userInputs[currentQuestion.key] = input;
        if (step < questions.length) {
          appendMessage("bot", questions[step].question);
          step++;
        } else {
          appendMessage("bot", "Processing your input...");

          fetch("/predict", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(userInputs),
          })
            .then((res) => res.json())
            .then((data) => {
              appendMessage("bot", `Prediction: ${data.prediction}`);
            })
            .catch((err) => {
              console.error(err);
              appendMessage("bot", "Something went wrong. Please try again.");
            });

          step = 0;
          userInputs = {};
        }
      }
    }

    function appendMessage(sender, text) {
      const messageDiv = document.createElement("div");
      messageDiv.classList.add("message", sender);
      messageDiv.innerText = text;
      chatBox.appendChild(messageDiv);
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    // Enter key to send message
    userInput.addEventListener("keypress", function(event) {
      if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
      }
    });

    // Create floating binary/hex animation
    function createBackgroundAnimation() {
      const bgElement = document.getElementById('bg-animation');
      const digits = ['0', '1', 'A', 'F', '2', 'B', 'E', '3', '7', 'D', '9'];
      const numDigits = 100;
      
      for (let i = 0; i < numDigits; i++) {
        const digit = document.createElement('div');
        digit.className = 'digit';
        digit.textContent = digits[Math.floor(Math.random() * digits.length)];
        
        // Random position
        const left = Math.random() * 100;
        const animationDuration = 15 + Math.random() * 30;
        const size = 10 + Math.random() * 20;
        const opacity = 0.1 + Math.random() * 0.3;
        
        digit.style.left = `${left}%`;
        digit.style.animationDuration = `${animationDuration}s`;
        digit.style.fontSize = `${size}px`;
        digit.style.opacity = opacity;
        digit.style.top = `${Math.random() * 100}%`;
        bgElement.appendChild(digit);
      }
    }
    
    createBackgroundAnimation();