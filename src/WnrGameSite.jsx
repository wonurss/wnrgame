import React, { useState, useEffect, useRef } from "react"; import { Card, CardContent } from "@/components/ui/card"; import { motion } from "framer-motion";

// -------- GLOBAL NICKNAME -------- function useNickname() { const [nickname, setNickname] = useState(() => { return localStorage.getItem("wnr_nickname") || ""; });

function saveNick(nick) { localStorage.setItem("wnr_nickname", nick); setNickname(nick); }

return { nickname, saveNick }; }

// -------- ONLINE PLAYER COUNTER -------- function useOnlineCounter(nickname) { const [online, setOnline] = useState(0);

async function updateOnline() { if (!nickname) return; try { const res = await fetch("https://api.jsonbin.io/v3/b/wnr-online-demo"); const data = await res.json(); let users = data?.record?.users || []; if (!users.includes(nickname)) users.push(nickname); users = [...new Set(users)]; await fetch("https://api.jsonbin.io/v3/b/wnr-online-demo", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ users }), }); setOnline(users.length); } catch {} }

async function loadOnline() { try { const res = await fetch("https://api.jsonbin.io/v3/b/wnr-online-demo"); const data = await res.json(); setOnline((data?.record?.users || []).length); } catch {} }

useEffect(() => { updateOnline(); loadOnline(); const i = setInterval(loadOnline, 5000); return () => clearInterval(i); }, [nickname]);

return online; }

// -------- GLOBAL CHAT -------- function GlobalChat({ nickname }) { const [messages, setMessages] = useState([]); const [text, setText] = useState("");

async function loadChat() { try { const res = await fetch("https://api.jsonbin.io/v3/b/wnr-chat-demo"); const data = await res.json(); setMessages(data?.record?.messages || []); } catch {} }

async function sendMessage() { if (!text || !nickname) return; try { const res = await fetch("https://api.jsonbin.io/v3/b/wnr-chat-demo"); const data = await res.json(); const current = data?.record?.messages || []; const newMessages = [...current, { nick: nickname, msg: text, time: new Date().toLocaleTimeString() }].slice(-50); await fetch("https://api.jsonbin.io/v3/b/wnr-chat-demo", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: newMessages }), }); setMessages(newMessages); setText(""); } catch {} }

useEffect(() => { loadChat(); const i = setInterval(loadChat, 4000); return () => clearInterval(i); }, []);

return ( <div className="flex flex-col gap-3"> <div className="h-64 overflow-y-auto bg-black/40 rounded-xl p-3"> {messages.map((m, i) => ( <div key={i} className="mb-1 text-sm"> <b>{m.nick}</b>: {m.msg} <span className="text-xs text-zinc-500 ml-2">{m.time}</span> </div> ))} </div> <div className="flex gap-2"> <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mesaj yaz..." className="flex-1 text-black px-3 py-2 rounded" /> <button onClick={sendMessage} className="bg-white text-black px-4 rounded-xl font-bold">Gönder</button> </div> </div> ); }

// -------- SIMPLE SNAKE -------- function SnakeGame() { const canvasRef = useRef(null); useEffect(() => { const canvas = canvasRef.current; const ctx = canvas.getContext("2d"); let snake = [{ x: 10, y: 10 }]; let food = { x: 5, y: 5 }; let dx = 1; let dy = 0; const grid = 20; function loop() { const head = { x: snake[0].x + dx, y: snake[0].y + dy }; if (head.x < 0 || head.y < 0 || head.x > 19 || head.y > 19 || snake.some((s) => s.x === head.x && s.y === head.y)) { snake = [{ x: 10, y: 10 }]; return; } snake.unshift(head); if (head.x === food.x && head.y === food.y) { food = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) }; } else { snake.pop(); } ctx.fillStyle = "black"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = "lime"; snake.forEach((s) => ctx.fillRect(s.x * grid, s.y * grid, grid - 2, grid - 2)); ctx.fillStyle = "red"; ctx.fillRect(food.x * grid, food.y * grid, grid - 2, grid - 2); } const interval = setInterval(loop, 120); window.onkeydown = (e) => { if (e.key === "ArrowUp" && dy === 0) { dx = 0; dy = -1; } if (e.key === "ArrowDown" && dy === 0) { dx = 0; dy = 1; } if (e.key === "ArrowLeft" && dx === 0) { dx = -1; dy = 0; } if (e.key === "ArrowRight" && dx === 0) { dx = 1; dy = 0; } }; return () => clearInterval(interval); }, []); return <canvas ref={canvasRef} width={400} height={400} className="rounded-xl" />; }

// -------- TOP MENU WITH SCROLL -------- function TopMenu() { const [open, setOpen] = useState(false); const menuItems = ["Anasayfa", "Oyunlar", "Chat", "Hakkında"];

const handleScroll = (id) => { const el = document.getElementById(id.toLowerCase()); if (el) { el.scrollIntoView({ behavior: 'smooth' }); setOpen(false); } };

return ( <div className="bg-zinc-900 text-white sticky top-0 z-50 shadow-md"> <div className="max-w-7xl mx-auto flex items-center justify-between p-4"> <div className="text-2xl font-bold">WNR GAME</div> <div className="hidden md:flex gap-6 font-semibold"> {menuItems.map((item) => ( <button key={item} onClick={() => handleScroll(item)} className="hover:text-green-400"> {item} </button> ))} </div> <div className="md:hidden"> <button onClick={() => setOpen(!open)} className="font-bold">☰</button> </div> </div> {open && ( <div className="flex flex-col md:hidden gap-2 px-4 pb-4"> {menuItems.map((item) => ( <button key={item} onClick={() => handleScroll(item)} className="hover:text-green-400"> {item} </button> ))} </div> )} </div> ); }

// -------- MAIN SITE -------- export default function WnrGamesSite() { const { nickname, saveNick } = useNickname(); const [inputNick, setInputNick] = useState(nickname); const online = useOnlineCounter(nickname);

return ( <div className="min-h-screen bg-black text-white"> <TopMenu /> <div id="anasayfa" className="p-6"> <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold mb-2"> 🎮 WNR GAME </motion.h1> <div className="mb-6 text-green-400 font-semibold">🟢 Online Oyuncu: {online}</div> <div className="mb-6 flex gap-3"> <input value={inputNick} onChange={(e) => setInputNick(e.target.value)} placeholder="Nickname" className="text-black px-3 py-2 rounded" /> <button onClick={() => saveNick(inputNick)} className="bg-white text-black px-4 py-2 rounded-xl font-bold">Kaydet</button> </div> </div>

<div id="oyunlar" className="p-6 grid lg:grid-cols-2 gap-6">
    <Card className="bg-zinc-900 border-zinc-800 rounded-2xl shadow-xl">
      <CardContent className="p-4">
        <h2 className="text-xl font-semibold mb-3">Snake</h2>
        <SnakeGame />
      </CardContent>
    </Card>
    <Card className="bg-zinc-900 border-zinc-800 rounded-2xl shadow-xl">
      <CardContent className="p-4">
        <h2 className="text-xl font-semibold mb-3">💬 Global Chat</h2>
        <GlobalChat nickname={nickname} />
      </CardContent>
    </Card>
  </div>

  <div id="chat" className="p-6"></div>
  <div id="hakkinda" className="p-6 text-zinc-400">WNR Game Portalı - Mini oyunlar ve chat deneyimi</div>
</div>

); }
