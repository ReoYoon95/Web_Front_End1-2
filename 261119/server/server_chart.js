const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

// 미들웨어 (클라이언트에서 접근 가능하도록 CORS 허용)
app.use(cors());
app.use(express.json()); // 프론트엔드가 POST로 보낸 JSON 데이터를 읽기 위해 필수!

// 실시간 데이터를 제공하는 REST API (GET 방식)
app.get('/api/data', (req, res) => {
    // 1. 값(Value) 생성: 10 ~ 100 사이의 랜덤한 가상 데이터 생성 
    const randomValue = Math.floor(Math.random() * 91) + 10;
    
    // 2. 라벨(Label) 생성: 현재 시간 (시:분:초)
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const timeLabel = `${hours}:${minutes}:${seconds}`;

    // 3. JSON 형태로 응답 (Axios가 이 데이터를 받게 됩니다)
    res.json({
        label: timeLabel,
        value: randomValue
    });
    console.log(timeLabel, randomValue); // 서버 콘솔에 출력 (디버깅용)
});

// 사용자가 입력한 숫자를 받아 처리하는 POST API
app.post('/api/data', (req, res) => {
    // 1. 프론트엔드가 보낸 chartVal을 꺼내 숫자(Number)로 변환
    const inputValue = Number(req.body.chartVal);

    // 빈 값이거나 숫자가 아닌 문자를 입력했을 때 400 에러 응답
    if (req.body.chartVal === '' || isNaN(inputValue)) {
        return res.status(400).json({ message: '올바른 숫자를 입력해주세요.' });
    }

    console.log(`사용자 입력 값 수신: ${inputValue}`);

    // 2. 검증된 숫자와 성공 메시지를 JSON으로 응답
    res.json({
        value: inputValue,
        message: `값(${inputValue})이 차트에 추가되었습니다!`
    });
});

app.listen(PORT, () => {
    console.log(`실시간 데이터 서버 실행 중: http://localhost:${PORT}`);
});