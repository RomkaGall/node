const axios = require('axios');
const CryptoJS = require('crypto-js');

// 1. Данные для подключения
const CONFIG = {
    url: 'https://anchorgoodscrm.pro/api/1.1/',
    apikey: 'qxlHcYg43elZewtHyiz2xh95gk5T1USO',
    secret: 'AeEXEDlzKf7rEQX95RflZ4yXCyJcAbLZ',
    sid: 8,
    key: 'DSVAQhcWh6fYGgaFVdGL3quwkANc5i0N'
};

// 2. Функция генерации подписи (строго по документации)
function generateMd5Sum(json, secret) {
    let string = '';

    // Рекурсивная функция для обхода и конкатенации значений
    function getSummaryString(data) {
        let str = '';
        if (typeof data === 'object' && data !== null) {
            // Сортируем ключи [cite: 20]
            const keys = Object.keys(data).sort();
            for (let key of keys) {
                str += getSummaryString(data[key]);
            }
        } else {
            // Склеиваем значения [cite: 21]
            str += data.toString();
        }
        return str;
    }

    string = getSummaryString(json);
    // MD5 от (строка значений + секрет) [cite: 22, 23]
    return CryptoJS.MD5(string + secret).toString();
}

// 3. Формируем структуру запроса
const requestData = {
    apikey: CONFIG.apikey, // Ключ доступа к API [cite: 16]
    object: 'Store',       // Имя объекта [cite: 16]
    method: 'GetCatalog',  // Имя вызываемого метода [cite: 16, 56]
    params: {
        sid: CONFIG.sid,   // ID магазина [cite: 78]
        key: CONFIG.key,   // Ключ магазина [cite: 78]
        type: 'all'        // Товары и услуги [cite: 78]
    }
};

// 4. Добавляем контрольную сумму md5sum [cite: 16]
requestData.md5sum = generateMd5Sum(requestData, CONFIG.secret);

// 5. Отправка POST запроса [cite: 12]
async function runTest() {
    try {
        console.log('Отправка запроса...');
        const response = await axios.post(CONFIG.url, requestData);
        
        if (response.data.status === 'OK') {
            console.log('Успех! Получен каталог:');
            console.log(JSON.stringify(response.data.result, null, 2));
        } else {
            console.log('Ошибка сервера:', response.data);
        }
    } catch (error) {
        console.error('Ошибка сети:', error.message);
    }
}

runTest();