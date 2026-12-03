# Frontend

Frontend проекта «Кампус» — пользовательский интерфейс платформы для создания и публикации гайдов и лонгридов.

## Технологии

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router

## Структура проекта

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── data/
│   ├── pages/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── Dockerfile
├── package.json
├── package-lock.json
└── vite.config.js
```

## Установка и локальный запуск

Для запуска необходим Node.js и npm.

1. Перейдите в папку Frontend:

```bash
cd frontend
```

2. Установите зависимости:

```bash
npm ci
```

3. Запустите сервер разработки:

```bash
npm run dev
```

После запуска приложение будет доступно по адресу:

http://localhost:5173

## Доступные команды

Запуск режима разработки:

```bash
npm run dev
```

Сборка проекта:

```bash
npm run build
```

Проверка кода:

```bash
npm run lint
```

Предварительный просмотр production-сборки:

```bash
npm run preview
```

## Запуск через Docker

Frontend можно запустить вместе с Backend из корневой папки проекта:

```bash
docker compose up --build
```

После запуска интерфейс будет доступен по адресу:

http://localhost:5173

Для остановки контейнеров используйте:

```bash
docker compose down
```

## Связь с Backend

Backend API доступен по адресу:

http://localhost:8002

Интерактивная документация API:

http://localhost:8002/docs

Подробное описание API находится в файле [../backend/API.md](../backend/API.md).
