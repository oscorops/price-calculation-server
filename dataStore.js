const fs = require('fs').promises;
const path = require('path');

// 数据文件路径
const DATA_FILE = path.join(__dirname, 'data.json');

// 初始化数据文件
async function initializeDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        // 如果文件不存在，创建并写入空数组
        await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf8');
        console.log('数据文件已创建:', DATA_FILE);
    }
}

// 读取数据
async function readData() {
    try {
        await initializeDataFile();
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('读取数据失败:', error);
        throw error;
    }
}

// 保存数据
async function saveData(data) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        return data;
    } catch (error) {
        console.error('保存数据失败:', error);
        throw error;
    }
}

// 添加记录
async function addRecord(record) {
    try {
        const data = await readData();
        // 为记录添加唯一ID和时间戳
        const newRecord = {
            ...record,
            id: Date.now().toString(), // 使用时间戳作为唯一ID
            createdAt: new Date().toISOString()
        };
        data.push(newRecord);
        const updatedData = await saveData(data);
        console.log('添加新记录:', newRecord.name);
        return updatedData;
    } catch (error) {
        console.error('添加记录失败:', error);
        throw error;
    }
}

// 删除记录
async function deleteRecord(name) {
    try {
        let data = await readData();
        // 按名称删除记录
        const initialLength = data.length;
        data = data.filter(item => item.name !== name);
        
        if (data.length < initialLength) {
            console.log('删除记录:', name);
            return await saveData(data);
        } else {
            console.log('未找到要删除的记录:', name);
            return data;
        }
    } catch (error) {
        console.error('删除记录失败:', error);
        throw error;
    }
}

module.exports = {
    readData,
    saveData,
    addRecord,
    deleteRecord
};
    