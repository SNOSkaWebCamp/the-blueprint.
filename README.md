# the-blueprint.

Веб-приложение для проектной школы WebCamp, созданное командой **the blueprint** в рамках SNOSkaWebCamp.

## О проекте

Проект «Кампус» — платформа для создания и публикации гайдов и лайфхаков. Основная задача реализованной Backend-функциональности — работа с лонгридами: создание, редактирование, сохранение черновиков и публикация материалов.

## Основные возможности

- Создание и редактирование лонгридов.
- Сохранение материалов в статусе черновика.
- Добавление текстовых и информационных блоков.
- Загрузка обложек в форматах JPG и PNG размером до 5 МБ.
- Добавление тегов.
- Публикация лонгридов.
- Получение опубликованных материалов.
- Проверка обязательных полей перед публикацией.

## Технологии

**Backend:**
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic

**Frontend:**
- React
- Vite
- Tailwind CSS

**Инфраструктура:**
- Docker
- Docker Compose
- Git

## Структура проекта

```text
the-blueprint/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── database.py
│   ├── uploads/
│   ├── Dockerfile
│   ├── API.md
│   └── readme.md
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── readme.md
└── docker-compose.yml
```

## Запуск проекта

Для запуска необходимы установленные Docker и Docker Compose.

1. Клонируйте репозиторий:

```bash
git clone https://github.com/SNOSkaWebCamp/the-blueprint.git
```

2. Перейдите в папку проекта:

```bash
cd the-blueprint
```

3. Соберите и запустите контейнеры:

```bash
docker compose up --build
```

После запуска приложение доступно по адресам:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8002
- Swagger UI: http://localhost:8002/docs

Для остановки контейнеров используйте:

```bash
docker compose down
```

## Документация

Подробное описание Backend API находится в файле [backend/API.md](backend/API.md).

Инструкции по Backend и Frontend находятся в соответствующих папках проекта.

## Команда

**the blueprint** — команда проекта, разработанного в рамках SNOSkaWebCamp.
