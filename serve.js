const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const { readData, addRecord, deleteRecord } = require('./dataStore');

// 创建Express应用
const app = express();
const server = http.createServer(app);

// 创建WebSocket服务器
const wss = new WebSocket.Server({ server });

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 存储所有连接的客户端
const clients = new Set();

// WebSocket连接处理
wss.on('connection', (ws) => {
    console.log('新客户端连接');
    clients.add(ws);

    // 发送当前所有数据给新连接的客户端
    async function sendInitialData() {
        try {
            const data = await readData();
            ws.send(JSON.stringify({
                type: 'initial',
                data: data
            }));
        } catch (error) {
            console.error('发送初始数据失败:', error);
        }
    }
    
    sendInitialData();

    // 处理客户端消息
    ws.on('message', (message) => {
        console.log('收到消息:', message.toString());
    });

    // 客户端断开连接
    ws.on('close', () => {
        console.log('客户端断开连接');
        clients.delete(ws);
    });

    // 错误处理
    ws.on('error', (error) => {
        console.error('WebSocket错误:', error);
    });
});

// 广播消息给所有客户端
async function broadcastUpdate() {
    try {
        const data = await readData();
        const message = JSON.stringify({
            type: 'update',
            data: data
        });
        
        clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    } catch (error) {
        console.error('广播更新失败:', error);
    }
}

// API路由
app.get('/api/data', async (req, res) => {
    try {
        const data = await readData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: '获取数据失败' });
    }
});

app.post('/api/data', async (req, res) => {
    try {
        const newRecord = req.body;
        await addRecord(newRecord);
        res.status(201).json({ success: true });
        // 广播更新
        broadcastUpdate();
    } catch (error) {
        res.status(500).json({ error: '添加数据失败' });
    }
});

app.delete('/api/data/:name', async (req, res) => {
    try {
        const name = req.params.name;
        await deleteRecord(name);
        res.json({ success: true });
        // 广播更新
        broadcastUpdate();
    } catch (error) {
        res.status(500).json({ error: '删除数据失败' });
    }
});

// 启动服务器
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});
    