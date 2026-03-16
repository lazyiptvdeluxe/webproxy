const express = require('express');
const axios = require('axios');
const app = express();

// Читаем список разрешенных доменов из переменной окружения
const WHITELIST = process.env.WHITELIST ? process.env.WHITELIST.split(',').map(d => d.trim()) : [];

app.get('/:protocol//:url(*)', async (req, res) => {
    // Собираем полный целевой URL из параметров
    const targetUrl = `${req.params.protocol}//${req.params.url}${req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''}`;
    
    try {
        const parsedUrl = new URL(targetUrl);
        const targetHostname = parsedUrl.hostname;

        // Проверка: есть ли основной домен в WHITELIST
        const isAllowed = WHITELIST.some(allowedDomain => 
            targetHostname === allowedDomain || targetHostname.endsWith(`.${allowedDomain}`)
        );

        if (!isAllowed) {
            return res.status(403).send('Error');
        }

        // Выполняем запрос к целевому ресурсу
        const response = await axios.get(targetUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
            responseType: 'text'
        });

        // Пробрасываем тип контента (HTML, JSON и т.д.)
        res.set('Content-Type', response.headers['content-type']);
        res.send(response.data);

    } catch (error) {
        res.status(500).send(`Error fetching the URL: ${error.message}`);
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
