// CampusGPT - JavaScript Implementation
class CampusGPT {
    constructor() {
        this.currentUser = null;
        this.userSchedule = null;
        this.courseMaterials = [];
        this.campusEvents = [];
        this.chatHistory = [];
        this.isAuthenticated = false;
        
        this.initializeApp();
    }

    // Initialize the application
    initializeApp() {
        this.initializeEventListeners();
        this.loadSampleData();
        this.setupDemoChat();
        this.setupFileUpload();
        this.setupAuthentication();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Chat functionality
        const chatInput = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-button');
        
        if (sendButton) {
            sendButton.addEventListener('click', () => this.handleUserMessage());
        }
        
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleUserMessage();
                }
            });
        }

        // Quick actions
        const quickActions = document.querySelectorAll('.quick-action');
        quickActions.forEach(action => {
            action.addEventListener('click', (e) => {
                const actionType = e.currentTarget.dataset.action;
                this.handleQuickAction(actionType);
            });
        });

        // Authentication
        const loginBtn = document.getElementById('login-btn');
        const logoutBtn = document.getElementById('logout-btn');
        
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.handleLogin());
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // File upload
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');
        
        if (uploadArea && fileInput) {
            uploadArea.addEventListener('click', () => fileInput.click());
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('drag-over');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                this.handleFileUpload(e.dataTransfer.files);
            });
            
            fileInput.addEventListener('change', (e) => {
                this.handleFileUpload(e.target.files);
            });
        }

        // Navigation
        const navLinks = document.querySelectorAll('nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
            });
        });
    }

    // Handle user messages in chat
    async handleUserMessage() {
        const chatInput = document.getElementById('chat-input');
        const message = chatInput.value.trim();
        
        if (!message) return;

        // Add user message to chat
        this.addMessageToChat(message, 'user');
        chatInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Process message and generate response
        try {
            const response = await this.processUserMessage(message);
            this.hideTypingIndicator();
            this.addMessageToChat(response, 'bot');
        } catch (error) {
            console.error('Error processing message:', error);
            this.hideTypingIndicator();
            this.addMessageToChat("I'm sorry, I encountered an error. Please try again.", 'bot');
        }
    }

    // Process user message and generate response
    async processUserMessage(message) {
        // Simulate API call delay
        await this.delay(1000 + Math.random() * 1000);

        // Classify intent and generate appropriate response
        const intent = this.classifyIntent(message);
        
        switch (intent.type) {
            case 'schedule':
                return this.handleScheduleQuery(intent, message);
            case 'academic':
                return this.handleAcademicQuery(intent, message);
            case 'navigation':
                return this.handleNavigationQuery(intent, message);
            case 'events':
                return this.handleEventsQuery(intent, message);
            case 'general':
            default:
                return this.handleGeneralQuery(message);
        }
    }

    // Classify user intent from message
    classifyIntent(message) {
        const lowerMessage = message.toLowerCase();
        
        // Schedule-related queries
        if (lowerMessage.includes('schedule') || 
            lowerMessage.includes('timetable') || 
            lowerMessage.includes('class') || 
            lowerMessage.includes('when is') ||
            lowerMessage.includes('tomorrow') ||
            lowerMessage.includes('today')) {
            return { type: 'schedule', confidence: 0.9 };
        }
        
        // Academic queries
        if (lowerMessage.includes('explain') || 
            lowerMessage.includes('what is') || 
            lowerMessage.includes('how does') || 
            lowerMessage.includes('chapter') ||
            lowerMessage.includes('note') ||
            lowerMessage.includes('pdf')) {
            return { type: 'academic', confidence: 0.85 };
        }
        
        // Navigation queries
        if (lowerMessage.includes('where is') || 
            lowerMessage.includes('how to get') || 
            lowerMessage.includes('location') || 
            lowerMessage.includes('map') ||
            lowerMessage.includes('direction')) {
            return { type: 'navigation', confidence: 0.8 };
        }
        
        // Events queries
        if (lowerMessage.includes('event') || 
            lowerMessage.includes('remind') || 
            lowerMessage.includes('club') || 
            lowerMessage.includes('fair') ||
            lowerMessage.includes('meeting')) {
            return { type: 'events', confidence: 0.85 };
        }
        
        return { type: 'general', confidence: 0.7 };
    }

    // Handle schedule-related queries
    handleScheduleQuery(intent, message) {
        if (!this.isAuthenticated) {
            return "Please log in to access your personalized schedule information.";
        }

        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('tomorrow')) {
            return this.getTomorrowSchedule();
        } else if (lowerMessage.includes('today')) {
            return this.getTodaySchedule();
        } else if (lowerMessage.includes('exam')) {
            return this.getExamSchedule();
        } else {
            return this.getCurrentSchedule();
        }
    }

    // Handle academic queries using RAG simulation
    handleAcademicQuery(intent, message) {
        if (this.courseMaterials.length === 0) {
            return "I don't have any course materials to reference yet. Please upload your course PDFs or notes first.";
        }

        // Simulate RAG-based response
        const topic = this.extractTopic(message);
        const relevantMaterial = this.findRelevantMaterial(topic);
        
        if (relevantMaterial) {
            return `Based on your ${relevantMaterial.course} materials (${relevantMaterial.type}):\n\n${relevantMaterial.content}\n\n*Source: ${relevantMaterial.source}*`;
        } else {
            return "I couldn't find specific information about that topic in your uploaded materials. Could you provide more context or check if the relevant materials are uploaded?";
        }
    }

    // Handle navigation queries
    handleNavigationQuery(intent, message) {
        const locations = this.extractLocations(message);
        
        if (locations.length >= 2) {
            return this.generateDirections(locations[0], locations[1]);
        } else if (locations.length === 1) {
            return this.getLocationInfo(locations[0]);
        } else {
            return "I can help you with campus navigation. Please specify where you want to go or ask for directions between two locations.";
        }
    }

    // Handle events queries
    handleEventsQuery(intent, message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('remind')) {
            const event = this.extractEventFromMessage(message);
            if (event) {
                this.setReminder(event);
                return `I've set a reminder for ${event.name} on ${event.date}.`;
            }
        }
        
        return this.getUpcomingEvents();
    }

    // Handle general queries
    handleGeneralQuery(message) {
        const responses = [
            "I'm here to help with your campus needs! You can ask me about your schedule, course materials, campus navigation, or upcoming events.",
            "As your campus assistant, I can help you with academic information, scheduling, navigation, and more. What specific information do you need?",
            "I'm designed to assist with various campus-related tasks. Feel free to ask about your classes, campus locations, events, or upload course materials for academic help."
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Quick action handlers
    handleQuickAction(actionType) {
        const messages = {
            'schedule': "Show me my schedule for today",
            'materials': "I want to ask about my course materials",
            'navigation': "How do I get to the library from here?",
            'events': "What events are happening this week?"
        };

        if (messages[actionType]) {
            document.getElementById('chat-input').value = messages[actionType];
            this.handleUserMessage();
        }
    }

    // Authentication handlers
    handleLogin() {
        // Simulate login process
        this.isAuthenticated = true;
        this.currentUser = {
            name: "John Doe",
            id: "STU2024001",
            major: "Computer Science"
        };
        
        this.updateUIAfterAuth();
        this.addMessageToChat("Welcome back, John! How can I help you today?", 'bot');
    }

    handleLogout() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.updateUIAfterAuth();
        this.addMessageToChat("You have been logged out. Please log in to access personalized features.", 'bot');
    }

    // File upload handling
    handleFileUpload(files) {
        if (!files.length) return;
        
        Array.from(files).forEach(file => {
            if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
                this.processPDFUpload(file);
            } else {
                this.processDocumentUpload(file);
            }
        });
        
        this.updateFileList();
    }

    // Simulate PDF processing
    processPDFUpload(file) {
        const courseMaterial = {
            id: Date.now(),
            name: file.name,
            type: 'PDF',
            course: this.extractCourseFromFilename(file.name),
            size: this.formatFileSize(file.size),
            uploadDate: new Date().toLocaleDateString(),
            content: this.generateSampleContent(file.name)
        };
        
        this.courseMaterials.push(courseMaterial);
        this.showNotification(`Successfully uploaded ${file.name}`, 'success');
    }

    // Sample data initialization
    loadSampleData() {
        // Sample schedule data
        this.userSchedule = {
            courses: [
                { code: "CS101", name: "Introduction to Computer Science", time: "Mon, Wed 9:00-10:30", location: "Tech Building 301", professor: "Dr. Smith" },
                { code: "MATH201", name: "Calculus II", time: "Tue, Thu 11:00-12:30", location: "Science Hall 205", professor: "Dr. Johnson" },
                { code: "PHYS101", name: "Physics I", time: "Mon, Wed, Fri 2:00-3:00", location: "Physics Building 102", professor: "Dr. Brown" }
            ],
            exams: [
                { course: "CS101", date: "2024-12-15", time: "9:00-11:00", location: "Tech Building 301" },
                { course: "MATH201", date: "2024-12-18", time: "1:00-3:00", location: "Science Hall 205" }
            ]
        };

        // Sample campus events
        this.campusEvents = [
            { name: "Career Fair", date: "2024-11-20", time: "10:00-16:00", location: "Student Center", type: "career" },
            { name: "Tech Club Meeting", date: "2024-11-22", time: "18:00-19:30", location: "Tech Building 401", type: "club" },
            { name: "Basketball Tournament", date: "2024-11-25", time: "14:00-17:00", location: "Sports Complex", type: "sports" }
        ];

        // Sample course materials (simulated)
        this.courseMaterials = [
            {
                id: 1,
                name: "Physics_101_Syllabus.pdf",
                type: "Syllabus",
                course: "PHYS101",
                size: "2.1 MB",
                uploadDate: "2024-10-15",
                content: "Newton's Laws of Motion: 1. An object at rest remains at rest... 2. Force equals mass times acceleration... 3. For every action, there is an equal and opposite reaction."
            }
        ];
    }

    // UI update methods
    updateUIAfterAuth() {
        const loginBtn = document.getElementById('login-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const userInfo = document.getElementById('user-info');
        
        if (this.isAuthenticated) {
            if (loginBtn) loginBtn.style.display = 'none';
            if (logoutBtn) logoutBtn.style.display = 'block';
            if (userInfo) {
                userInfo.textContent = `Welcome, ${this.currentUser.name}`;
                userInfo.style.display = 'block';
            }
        } else {
            if (loginBtn) loginBtn.style.display = 'block';
            if (logoutBtn) logoutBtn.style.display = 'none';
            if (userInfo) userInfo.style.display = 'none';
        }
    }

    addMessageToChat(message, sender) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.textContent = message;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add to chat history
        this.chatHistory.push({ sender, message, timestamp: new Date() });
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot-message typing';
        typingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
        
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after delay
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Helper methods
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    extractTopic(message) {
        // Simple topic extraction - in real implementation, use NLP
        const topics = ['newton', 'calculus', 'programming', 'physics', 'math', 'algorithm'];
        const lowerMessage = message.toLowerCase();
        
        for (const topic of topics) {
            if (lowerMessage.includes(topic)) {
                return topic;
            }
        }
        return 'general';
    }

    findRelevantMaterial(topic) {
        return this.courseMaterials.find(material => 
            material.content.toLowerCase().includes(topic) || 
            material.course.toLowerCase().includes(topic)
        ) || this.courseMaterials[0];
    }

    extractLocations(message) {
        const locations = ['library', 'engineering', 'science', 'student center', 'cafeteria', 'dormitory'];
        const foundLocations = [];
        
        locations.forEach(location => {
            if (message.toLowerCase().includes(location)) {
                foundLocations.push(location);
            }
        });
        
        return foundLocations;
    }

    generateDirections(from, to) {
        const directions = {
            'library to engineering': "Walk straight from the library main entrance, turn left at the fountain, and the Engineering building will be on your right (approx. 5 minute walk).",
            'engineering to library': "Exit the Engineering building, turn right, walk past the fountain, and the Library will be straight ahead (approx. 5 minute walk).",
            'default': `To get from ${from} to ${to}: Exit the ${from}, follow the main path north, and you'll find the ${to} on your left (approx. 5-7 minute walk).`
        };
        
        return directions[`${from} to ${to}`] || directions[`${to} to ${from}`] || directions.default;
    }

    getLocationInfo(location) {
        const locations = {
            'library': "The main library is open from 7 AM to 11 PM. It has 4 floors with study spaces, computer labs, and group study rooms.",
            'engineering': "The Engineering building houses the Computer Science, Electrical Engineering, and Mechanical Engineering departments. Labs are on floors 2-4.",
            'default': `The ${location} is located on the main campus. For specific hours and services, check the campus map or website.`
        };
        
        return locations[location] || locations.default;
    }

    extractCourseFromFilename(filename) {
        const matches = filename.match(/([A-Z]{2,4}\d{3})/);
        return matches ? matches[1] : 'General';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    generateSampleContent(filename) {
        const courses = {
            'PHYS101': "This course covers fundamental principles of physics including mechanics, thermodynamics, and waves. Key topics include Newton's laws, conservation laws, and wave properties.",
            'CS101': "Introduction to programming concepts using Python. Topics include variables, control structures, functions, and basic algorithms.",
            'MATH201': "Advanced calculus topics including integration techniques, series, and multivariable calculus fundamentals."
        };
        
        const courseCode = this.extractCourseFromFilename(filename);
        return courses[courseCode] || "Course materials covering key concepts and learning objectives for the semester.";
    }

    getTomorrowSchedule() {
        if (!this.userSchedule) return "No schedule data available.";
        
        const courses = this.userSchedule.courses
            .filter(course => course.time.includes('Mon') || course.time.includes('Wed') || course.time.includes('Fri'))
            .map(course => `- ${course.code}: ${course.name} (${course.time}) in ${course.location}`)
            .join('\n');
        
        return `Your schedule for tomorrow:\n\n${courses || "No classes scheduled for tomorrow."}`;
    }

    getTodaySchedule() {
        if (!this.userSchedule) return "No schedule data available.";
        
        const courses = this.userSchedule.courses
            .filter(course => course.time.includes('Tue') || course.time.includes('Thu'))
            .map(course => `- ${course.code}: ${course.name} (${course.time}) in ${course.location}`)
            .join('\n');
        
        return `Your schedule for today:\n\n${courses || "No classes scheduled for today."}`;
    }

    getExamSchedule() {
        if (!this.userSchedule || !this.userSchedule.exams.length) {
            return "No exam schedule found.";
        }
        
        const exams = this.userSchedule.exams
            .map(exam => `- ${exam.course}: ${exam.date} at ${exam.time} in ${exam.location}`)
            .join('\n');
        
        return `Your upcoming exams:\n\n${exams}`;
    }

    getCurrentSchedule() {
        if (!this.userSchedule) return "No schedule data available.";
        
        const courses = this.userSchedule.courses
            .map(course => `- ${course.code}: ${course.name} (${course.time}) with ${course.professor}`)
            .join('\n');
        
        return `Your current schedule:\n\n${courses}`;
    }

    getUpcomingEvents() {
        if (!this.campusEvents.length) {
            return "No upcoming events found. Check the campus calendar for updates.";
        }
        
        const events = this.campusEvents
            .map(event => `- ${event.name}: ${event.date} at ${event.time} in ${event.location}`)
            .join('\n');
        
        return `Upcoming campus events:\n\n${events}`;
    }

    extractEventFromMessage(message) {
        // Simple event extraction - in real implementation, use more sophisticated NLP
        for (const event of this.campusEvents) {
            if (message.toLowerCase().includes(event.name.toLowerCase())) {
                return event;
            }
        }
        return null;
    }

    setReminder(event) {
        // In a real implementation, this would integrate with calendar APIs
        console.log(`Reminder set for: ${event.name} on ${event.date} at ${event.time}`);
        this.showNotification(`Reminder set for ${event.name}`, 'success');
    }

    scrollToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    updateFileList() {
        const fileList = document.getElementById('file-list');
        if (!fileList) return;

        fileList.innerHTML = this.courseMaterials.map(material => `
            <li>
                <div class="file-info">
                    <i class="fas fa-file-pdf file-icon"></i>
                    <div>
                        <div class="file-name">${material.name}</div>
                        <div class="file-details">${material.course} • ${material.size} • Uploaded ${material.uploadDate}</div>
                    </div>
                </div>
                <div class="file-actions">
                    <button onclick="campusGPT.deleteFile(${material.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `).join('');
    }

    deleteFile(fileId) {
        this.courseMaterials = this.courseMaterials.filter(material => material.id !== fileId);
        this.updateFileList();
        this.showNotification('File deleted successfully', 'success');
    }

    // Setup methods for demo
    setupDemoChat() {
        // Add welcome message
        setTimeout(() => {
            this.addMessageToChat("Hello! I'm CampusGPT, your intelligent campus assistant. I can help with your schedule, course questions, campus navigation, and event reminders. How can I assist you today?", 'bot');
        }, 1000);
    }

    setupFileUpload() {
        // Initialize file list
        this.updateFileList();
    }

    setupAuthentication() {
        // Check if user is already authenticated (in a real app, this would check tokens)
        const savedUser = localStorage.getItem('campusGPT_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.isAuthenticated = true;
            this.updateUIAfterAuth();
        }
    }
}

// Additional utility functions
function initializeCampusGPT() {
    window.campusGPT = new CampusGPT();
    
    // Add CSS for notifications and typing indicator
    const additionalStyles = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        }
        
        .notification.success {
            background: var(--success);
        }
        
        .notification.error {
            background: var(--danger);
        }
        
        .notification.info {
            background: var(--primary);
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        .typing-dots {
            display: flex;
            gap: 4px;
        }
        
        .typing-dots span {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--gray);
            animation: typing 1.4s infinite ease-in-out;
        }
        
        .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .typing-dots span:nth-child(2) { animation-delay: -0.16s; }
        
        @keyframes typing {
            0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
            40% { transform: scale(1); opacity: 1; }
        }
        
        .drag-over {
            border-color: var(--primary) !important;
            background: var(--light) !important;
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = additionalStyles;
    document.head.appendChild(styleSheet);
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCampusGPT);

// Export for module usage (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CampusGPT, initializeCampusGPT };
}