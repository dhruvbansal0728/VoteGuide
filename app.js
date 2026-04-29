document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Chatbot Logic ---
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    // Simple mock responses
    const responses = {
        'register': 'You can register to vote online, by mail, or in person at your local election office. The deadline is October 5, 2026. Do you need a link to the registration portal?',
        'id': 'ID requirements vary by state. Many require a state-issued photo ID (like a driver\'s license) or a passport. Some allow utility bills. What state are you in?',
        'mail': 'To vote by mail, you must request a mail-in ballot by October 27, 2026. Once received, fill it out completely and sign the envelope before mailing it back.',
        'early': 'Early voting starts on October 19, 2026. This allows you to vote in person before Election Day and avoid long lines!',
        'where': 'You can find your specific polling place by visiting your local county election website or using the national polling place locator tool.',
        'default': 'That\'s a great question! For the most accurate information regarding your specific situation, I recommend checking your local state election website or the official Election Assistance Commission (EAC) site.'
    };

    function appendMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        
        let avatarIcon = sender === 'assistant' ? 'fa-robot' : 'fa-user';
        
        messageDiv.innerHTML = `
            <div class="avatar"><i class="fa-solid ${avatarIcon}"></i></div>
            <div class="bubble">${text}</div>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll
    }

    function processChat() {
        const text = chatInput.value.trim();
        if (!text) return;

        // User message
        appendMessage(text, 'user');
        chatInput.value = '';

        // Simulate typing delay
        setTimeout(() => {
            let responseText = responses.default;
            const lowerText = text.toLowerCase();
            
            // Simple keyword matching
            if (lowerText.includes('register') || lowerText.includes('registration')) responseText = responses.register;
            else if (lowerText.includes('id') || lowerText.includes('identification')) responseText = responses.id;
            else if (lowerText.includes('mail') || lowerText.includes('absentee')) responseText = responses.mail;
            else if (lowerText.includes('early')) responseText = responses.early;
            else if (lowerText.includes('where') || lowerText.includes('polling') || lowerText.includes('location')) responseText = responses.where;

            appendMessage(responseText, 'assistant');
        }, 600);
    }

    sendBtn.addEventListener('click', processChat);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') processChat();
    });

    // Quick Actions Logic
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chatInput.value = chip.dataset.query;
            processChat();
        });
    });

    // --- 2. Timeline Modal Logic ---
    const milestones = document.querySelectorAll('.timeline-milestone');
    const modalOverlay = document.getElementById('modal-overlay');
    const closeModalBtn = document.getElementById('close-modal');
    const modalContent = document.getElementById('modal-content');

    const timelineData = {
        'register': {
            title: 'Voter Registration Deadline - Oct 5',
            body: 'This is the last day to register to vote for the Fall 2026 election. You must submit your registration application online or have it postmarked by this date.'
        },
        'early': {
            title: 'Start of Early Voting - Oct 19',
            body: 'Early in-person voting periods begin. This is a great way to avoid lines on Election Day. Check your local county office for specific early voting locations and hours.'
        },
        'mail': {
            title: 'Mail-in Ballot Request Deadline - Oct 27',
            body: 'If you plan to vote by mail, your application to receive a mail-in ballot must be received by your election office by today. Do not wait until the last minute!'
        },
        'election': {
            title: 'Election Day - Nov 3',
            body: 'The final day to cast your ballot. Polling places are typically open from 7:00 AM to 8:00 PM. If you are in line when polls close, you are allowed to vote.'
        }
    };

    function openModal(id) {
        const data = timelineData[id];
        if (!data) return;
        
        modalContent.innerHTML = `
            <h3>${data.title}</h3>
            <p>${data.body}</p>
        `;
        modalOverlay.classList.remove('hidden');
    }

    function closeModal() {
        modalOverlay.classList.add('hidden');
    }

    milestones.forEach(milestone => {
        milestone.addEventListener('click', () => openModal(milestone.dataset.id));
        milestone.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') openModal(milestone.dataset.id);
        });
    });

    closeModalBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // --- 3. Wizard Logic ---
    let currentStep = 1;
    const totalSteps = 4;
    const nextBtns = document.querySelectorAll('.next-btn');
    const prevBtns = document.querySelectorAll('.prev-btn');
    const resetBtn = document.querySelector('.reset-wizard-btn');
    const progressBar = document.getElementById('wizard-progress');
    const indicators = document.querySelectorAll('.step-indicator');
    const stepDivs = document.querySelectorAll('.wizard-step');

    function updateWizard() {
        // Update steps visibility
        stepDivs.forEach((step, index) => {
            if (index + 1 === currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Update progress bar width
        const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
        progressBar.style.width = `${progressPercentage}%`;

        // Update indicators
        indicators.forEach((ind, index) => {
            const stepNum = index + 1;
            ind.classList.remove('active', 'completed');
            if (stepNum < currentStep) {
                ind.classList.add('completed');
            } else if (stepNum === currentStep) {
                ind.classList.add('active');
            }
        });
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep < totalSteps) {
                currentStep++;
                updateWizard();
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateWizard();
            }
        });
    });

    resetBtn.addEventListener('click', () => {
        currentStep = 1;
        updateWizard();
    });

    // --- 4. Persistent Help Button ---
    const helpFab = document.getElementById('help-fab');
    helpFab.addEventListener('click', () => {
        // Reset the wizard
        currentStep = 1;
        updateWizard();
        
        // Add a helpful message to the chat
        appendMessage("I've reset your 'How to Vote' guide. Is there anything specific you need help finding on this dashboard?", 'assistant');
        
        // Scroll smoothly to the top/chat section
        document.getElementById('chat-section').scrollIntoView({ behavior: 'smooth' });
    });

    // --- 5. Theme Toggle Logic ---
    const themeToggle = document.getElementById('theme-toggle');
    const rootElement = document.documentElement;
    const themeIcon = themeToggle.querySelector('i');

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        rootElement.classList.add('dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeToggle.addEventListener('click', () => {
        rootElement.classList.toggle('dark');
        if (rootElement.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
            themeIcon.classList.replace('fa-moon', 'fa-sun');
        } else {
            localStorage.setItem('theme', 'light');
            themeIcon.classList.replace('fa-sun', 'fa-moon');
        }
    });
});
