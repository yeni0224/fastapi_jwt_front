import React, { useEffect, useState, useRef } from 'react';
import dayjs from 'dayjs';
 
const ChatApp = () => {
  const [messages, setMessages] = useState([]);//메세지 목록 저장
  const [username, setUsername] = useState('');//접속한 이름 저장
  const [connected, setConnected] = useState(false);//접속 상태
  const [input, setInput] = useState('');//메세지
  const ws = useRef(null);//웹소켓 객체 저장, 화면이 랜더링되어도 내용이 변하지 않게
 
  //웹소켓 객체를 만들어 서버와 연결하는 동작
  const connect = () => {
    //1.ws 프로토콜을 사용해 websocket 연결 시도, fastapi주소 추가    
    ws.current = new WebSocket("ws://localhost:8000/ws-chat");
    //2.onopen : 연결이 성공적으로 이뤄지면 함수 수행
    ws.current.onopen = () => {
      setConnected(true);//접속상태 변경, message 부분 출력됨
    //send():서버에 json 문자열로 메세지 전송
      ws.current.send(JSON.stringify({
        sender: username || "Anonymous",//접속자 없으면 보낼 기본문자열
        type: "JOIN"
      }));
    };
    //3.onmessage:서버로부터 메세지 도착했을 때 수행
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);//js객체로 내용을 꺼냄
      //기존 메세지+서버가 새로 보낸 메세지 새로운 배열로 만들어 저장
      setMessages(prev => [...prev, data]);
    };
    //4.onclose:서버와의 연결 종료 시 수행
    ws.current.onclose = () => {
      setConnected(false);
    };
  };
 
  //서버에 내가 입력한 메세지 전송
  const sendMessage = () => {
    if (ws.current && input.trim()) {
      ws.current.send(JSON.stringify({
        sender: username || "Anonymous",
        content: input,
        type: "CHAT"
      }));
      setInput('');
    }
  };

  const saveMessage=async()=>{
    try{
      const response = await fetch("http://localhost:8000/api/save-message",{
        method:"POST",
        headers:{'Content-type':'application/json'},
        body:JSON.stringify({sender:username, content:messages}),
      });
      const data = await response.json();
      alert("저장 완료 ", data.messages);
    }catch(err){console.log("메세지 저장 실패:",err)};
  };
 
  return (
    <div style={{ padding: 20 }}>
    <h2>실시간 채팅 (FastAPI)</h2>
    {/*접속 안되는 경우*/}
      {!connected && ( 
        <div><input
            placeholder="사용자명 입력"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        <button onClick={connect}>접속</button></div>
      )}
      {connected && (<> {/*접속 되는 경우*/}
        <div style={{ maxHeight: 300, overflowY: 'scroll', border: '1px solid gray' }}>
            {messages.map((msg, idx) => (
            <div key={idx}>
            <b>{msg.sender}:</b> {msg.content}
            <small style={{ marginLeft: 10 }}>
                  {dayjs(msg.timestamp).format('HH:mm:ss')}</small>
            </div>
            ))}</div>
 
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
            <button onClick={sendMessage}>전송</button>
            <button onClick={saveMessage}>대화내역 저장</button>
            </>
      )}
    </div>
  );
};
 
export default ChatApp;