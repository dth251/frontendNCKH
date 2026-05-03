// =====================================================
// AI CHAT PAGE - No emoji
// =====================================================
(function () {
    const params    = new URLSearchParams(window.location.search);
    const courseId  = parseInt(params.get('id')) || 1;
    const chapterIdx = parseInt(params.get('ch')) || 2;

    const CHAPTERS = {
        1: ['Giới hạn và liên tục','Đạo hàm và vi phân','Tích phân bất định','Tích phân xác định','Ứng dụng tích phân'],
        2: ['Vật chất và ý thức','Phép biện chứng duy vật','Chủ nghĩa duy vật lịch sử','Kinh tế chính trị Mác-Lênin'],
        3: ['Giới thiệu về AI','Tìm kiếm và suy diễn','Machine Learning cơ bản','Mạng nơ-ron nhân tạo','Xử lý ngôn ngữ tự nhiên','Thị giác máy tính'],
        4: ['Cú pháp Python','Hàm và module','OOP','Xử lý file','NumPy & Pandas','Dự án thực hành','Web scraping','Flask API'],
        5: ['Mô hình OSI & TCP/IP','Địa chỉ IP và Subnet','Giao thức định tuyến','Bảo mật mạng','Mạng không dây','Cloud Networking','Labs'],
        default: ['Bài 1','Bài 2','Bài 3','Bài 4','Bài 5'],
    };

    const AI_RESPONSES = [
        'Đây là câu hỏi hay! Để giải thích rõ hơn, chúng ta cần xem xét từng bước một.',
        'Bạn đang hỏi về một chủ đề quan trọng trong bài học. Về cơ bản, khái niệm này được hiểu như sau...',
        'Câu hỏi của bạn liên quan đến phần cốt lõi của chương học. Hãy để tôi phân tích từ đầu nhé.',
        'Rất vui được hỗ trợ! Dựa trên nội dung chương này, tôi sẽ giải thích theo từng bước để bạn dễ hiểu hơn.',
        'Đây là điểm mà nhiều sinh viên thường nhầm lẫn. Hãy để tôi làm rõ từng phần một.',
    ];

    const WELCOME = {
        1: 'Chào bạn! Tôi là <strong>Gia sư AI PTIT</strong>, sẵn sàng hỗ trợ bạn học <strong>Giải tích 1</strong>. Hiện tại chúng ta đang ở chương <strong>Tích phân bất định</strong>. Bạn muốn bắt đầu từ lý thuyết hay đi thẳng vào bài tập?',
        3: 'Xin chào! Tôi sẵn sàng đồng hành cùng bạn trong môn <strong>Nhập môn Trí tuệ nhân tạo</strong>. Chúng ta đang học về <strong>Machine Learning cơ bản</strong> — một trong những chủ đề thú vị nhất của AI! Bạn muốn tìm hiểu điều gì trước?',
        default: 'Xin chào! Tôi là <strong>Gia sư AI PTIT</strong>, sẵn sàng hỗ trợ bạn học tập 24/7. Hãy đặt câu hỏi về bài học, tôi sẽ giải thích chi tiết và dễ hiểu nhất có thể.',
    };

    const SUGGESTIONS = [
        'Giải thích khái niệm cơ bản',
        'Cho tôi một ví dụ minh họa',
        'Hướng dẫn giải bài tập',
        'Ôn lại nội dung trước',
        'Bài tập thực hành',
    ];

    let isTyping = false;
    const course   = COURSES.find(c => c.id === courseId) || COURSES[0];
    const chapters = CHAPTERS[courseId] || CHAPTERS.default;
    const currentChapter = chapters[chapterIdx] || chapters[0];

    function init() {
        document.title = `Gia sư AI: ${currentChapter} - PTIT`;
        document.getElementById('chatCourseName').textContent = course.title;
        document.getElementById('chatChapterName').textContent = currentChapter;
        document.getElementById('backBtn').href = `course-detail.html?id=${courseId}`;

        document.getElementById('chatChapters').innerHTML = chapters.map((ch, i) => `
            <a href="ai-chat.html?id=${courseId}&ch=${i}" class="session-card ${i === chapterIdx ? 'active' : ''}" style="display:block;text-decoration:none;margin-bottom:8px;">
                <div class="session-title" style="font-size:13px;">Chương ${i + 1}: ${ch}</div>
                <span class="status-badge ${i < chapterIdx ? '' : i === chapterIdx ? 'pending' : 'locked'}" style="margin-top:4px;">
                    ${i < chapterIdx ? 'Hoàn thành' : i === chapterIdx ? 'Đang học' : 'Chưa học'}
                </span>
            </a>`).join('');

        document.getElementById('quickSuggestions').innerHTML =
            SUGGESTIONS.map(s => `<button class="suggestion-chip" onclick="sendSuggestion('${s}')">${s}</button>`).join('');

        const welcome = WELCOME[courseId] || WELCOME.default;
        appendMessage('ai', welcome);
    }

    function appendMessage(type, html) {
        const container = document.getElementById('chatMessages');
        const isUser    = type === 'user';
        const label     = isUser ? 'Tôi' : 'AI';
        const div       = document.createElement('div');
        div.className   = `msg-row ${type}`;
        div.innerHTML   = `
            <div class="msg-avatar ${type}">${label}</div>
            <div class="msg-bubble">${html}</div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    }

    function showTyping() {
        const container = document.getElementById('chatMessages');
        const div       = document.createElement('div');
        div.className   = 'msg-row ai';
        div.id          = 'typingIndicator';
        div.innerHTML   = `
            <div class="msg-avatar ai">AI</div>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    }

    function removeTyping() { document.getElementById('typingIndicator')?.remove(); }

    function getAIResponse(question) {
        const resp = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
        const kw   = question.split(' ').slice(0, 4).join(' ');
        return resp + ` Cụ thể với <strong>"${kw}"</strong>, bạn có thể tham khảo thêm các ví dụ trong phần tài liệu của chương này.`;
    }

    function sendMessage(text) {
        if (!text.trim() || isTyping) return;
        isTyping = true;
        appendMessage('user', text);
        document.getElementById('chatInput').value = '';
        document.getElementById('chatInput').style.height = 'auto';
        document.getElementById('sendBtn').disabled = true;
        document.getElementById('quickSuggestions').style.display = 'none';

        showTyping();
        setTimeout(() => {
            removeTyping();
            appendMessage('ai', getAIResponse(text));
            isTyping = false;
            document.getElementById('sendBtn').disabled = false;
        }, 1200 + Math.random() * 800);
    }

    window.sendSuggestion = (text) => sendMessage(text);

    document.addEventListener('DOMContentLoaded', () => {
        init();

        document.getElementById('chatForm').addEventListener('submit', e => {
            e.preventDefault();
            sendMessage(document.getElementById('chatInput').value.trim());
        });

        const input = document.getElementById('chatInput');
        input.addEventListener('input', () => {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 120) + 'px';
        });
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input.value.trim());
            }
        });
    });
})();
