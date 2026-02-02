class ColorFindingGame {
    constructor() {
        this.currentRound = 1;
        this.maxRounds = 4;
        this.backgroundColor = '';
        this.gameArea = document.getElementById('game-area');
        this.resultScreen = document.getElementById('result-screen');
        this.finalScreen = document.getElementById('final-screen');
        this.timer = 3;
        this.circles = [];
        this.roundResults = [];
        this.gameActive = false;
        
        // 초기 동그라미 개수
        this.redCount = 10;
        this.blueCount = 10;
        
        this.init();
    }
    
    init() {
        this.setRandomBackground();
        this.bindEvents();
        this.startRound();
    }
    
    setRandomBackground() {
        // 빨강 또는 파랑 중 랜덤 선택
        const colors = ['red', 'blue'];
        const selectedColor = colors[Math.floor(Math.random() * colors.length)];
        
        if (selectedColor === 'red') {
            this.backgroundColor = '#cc4444'; // 중간 톤 빨강
            document.body.style.backgroundColor = this.backgroundColor;
        } else {
            this.backgroundColor = '#4444cc'; // 중간 톤 파랑
            document.body.style.backgroundColor = this.backgroundColor;
        }
    }
    
    bindEvents() {
        document.getElementById('next-round-btn').addEventListener('click', () => {
            this.nextRound();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restart();
        });
    }
    
    startRound() {
        this.gameActive = true;
        this.timer = 3;
        this.circles = [];
        
        // UI 업데이트
        document.getElementById('current-round').textContent = `라운드 ${this.currentRound}`;
        this.gameArea.style.display = 'block';
        this.resultScreen.style.display = 'none';
        this.finalScreen.style.display = 'none';
        
        // 동그라미 생성
        this.createCircles();
        
        // 타이머 시작
        this.startTimer();
    }
    
    createCircles() {
        this.gameArea.innerHTML = '';
        
        // 빨간 동그라미 생성
        for (let i = 0; i < this.redCount; i++) {
            this.createCircle('red');
        }
        
        // 파란 동그라미 생성
        for (let i = 0; i < this.blueCount; i++) {
            this.createCircle('blue');
        }
    }
    
    createCircle(color) {
        const circle = document.createElement('div');
        circle.className = 'circle';
        
        // 동그라미 크기 통일
        const size = 40; // 모든 동그라미 40px로 통일
        circle.style.width = size + 'px';
        circle.style.height = size + 'px';
        circle.style.border = '0';
        circle.style.outline = '0';
        circle.style.boxShadow = 'none';
        circle.style.imageRendering = 'pixelated';
        circle.style.webkitFontSmoothing = 'none';
        
        // 색상 설정 (바탕색과 극도로 비슷하게)
        if (color === 'red') {
            // 바탕이 빨강이면 극미세한 차이의 빨강
            const redVariation = this.backgroundColor === '#cc4444' ? '#cc4445' : '#cc4443';
            circle.style.backgroundColor = redVariation;
        } else {
            // 바탕이 파랑이면 극미세한 차이의 파랑
            const blueVariation = this.backgroundColor === '#4444cc' ? '#4445cc' : '#4443cc';
            circle.style.backgroundColor = blueVariation;
        }
        
        // 랜덤 위치 설정
        const maxX = this.gameArea.offsetWidth - size;
        const maxY = this.gameArea.offsetHeight - size;
        
        circle.style.left = Math.max(0, Math.random() * maxX) + 'px';
        circle.style.top = Math.max(0, Math.random() * maxY) + 'px';
        
        // 클릭 이벤트
        circle.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.gameActive) {
                this.removeCircle(circle, color);
            }
        });
        
        // 터치 이벤트 (모바일)
        circle.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.gameActive) {
                this.removeCircle(circle, color);
            }
        });
        
        this.gameArea.appendChild(circle);
        this.circles.push({ element: circle, color: color });
    }
    
    removeCircle(circleElement, color) {
        // 클릭 효과음 (Web Audio API 사용)
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // 오디오 재생 실패 시 무시
        }
        
        // 동그라미 제거 애니메이션
        circleElement.style.transform = 'scale(0)';
        circleElement.style.opacity = '0';
        
        setTimeout(() => {
            if (circleElement.parentNode) {
                circleElement.parentNode.removeChild(circleElement);
            }
        }, 100);
        
        // circles 배열에서 제거
        this.circles = this.circles.filter(c => c.element !== circleElement);
    }
    
    startTimer() {
        const timerElement = document.getElementById('timer');
        
        const countdown = setInterval(() => {
            timerElement.textContent = this.timer;
            
            if (this.timer <= 0) {
                clearInterval(countdown);
                this.endRound();
            }
            
            this.timer--;
        }, 1000);
    }
    
    endRound() {
        this.gameActive = false;
        
        // 남은 동그라미 개수 계산
        const remainingRed = this.circles.filter(c => c.color === 'red').length;
        const remainingBlue = this.circles.filter(c => c.color === 'blue').length;
        
        // 결과 저장
        this.roundResults.push({
            round: this.currentRound,
            red: remainingRed,
            blue: remainingBlue
        });
        
        // 다음 라운드를 위한 동그라미 개수 설정 (2배)
        this.redCount = remainingRed * 2;
        this.blueCount = remainingBlue * 2;
        
        // 결과 화면 표시
        this.showRoundResult(remainingRed, remainingBlue);
    }
    
    showRoundResult(red, blue) {
        this.gameArea.style.display = 'none';
        this.resultScreen.style.display = 'block';
        
        document.getElementById('red-remaining').textContent = red;
        document.getElementById('blue-remaining').textContent = blue;
        
        // 마지막 라운드인지 확인
        if (this.currentRound >= this.maxRounds) {
            document.getElementById('next-round-btn').textContent = '결과 보기';
        }
    }
    
    nextRound() {
        if (this.currentRound >= this.maxRounds) {
            this.showFinalResults();
        } else {
            this.currentRound++;
            this.startRound();
        }
    }
    
    showFinalResults() {
        this.resultScreen.style.display = 'none';
        this.finalScreen.style.display = 'block';
        
        const resultsList = document.getElementById('final-results-list');
        resultsList.innerHTML = '';
        
        this.roundResults.forEach(result => {
            const roundDiv = document.createElement('div');
            roundDiv.className = 'round-result';
            roundDiv.innerHTML = `
                <span>라운드 ${result.round}:</span>
                <span>빨강 ${result.red}개, 파랑 ${result.blue}개</span>
            `;
            resultsList.appendChild(roundDiv);
        });
    }
    
    restart() {
        this.currentRound = 1;
        this.redCount = 10;
        this.blueCount = 10;
        this.roundResults = [];
        this.setRandomBackground();
        this.startRound();
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new ColorFindingGame();
});