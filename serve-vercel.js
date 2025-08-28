const express = require('express');
const path = require('path');
const { readData, addRecord, deleteRecord } = require('./dataStore');

// 创建Express应用
const app = express();

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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
    } catch (error) {
        res.status(500).json({ error: '添加数据失败' });
    }
});

app.delete('/api/data/:name', async (req, res) => {
    try {
        const name = req.params.name;
        await deleteRecord(name);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: '删除数据失败' });
    }
});

// 健康检查端点
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 处理所有其他路由，返回 index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 导出应用供 Vercel 使用
module.exports = app;

// 如果直接运行此文件，启动服务器
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`服务器运行在 http://localhost:${PORT}`);
    });
}
