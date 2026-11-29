const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const USER = {
    id : "admin",
    password : "1234",
};

app.post('/login', (req, res) => {
    const{id, password} = req.body;

    console.log(`로그인 시도: ID=${id}, Password=${password}`);
    
    if (id === USER.id && password === USER.password) {
        res.json({ success: true, message: "로그인 성공!"});
    }
    else {
        res.status(401).json({ success: false, message: "아이디 또는 비밀번호가 틀렸습니다."});
    }
});

app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
});