# demo_hse

Учебный проект для демонстрации деплоя Java-приложения из GitHub в Dokploy. На доске можно добавить заметку и увидеть её после обновления страницы. Приложение использует Java 21, Spring Boot, JDBC, PostgreSQL и обычные HTML, CSS и JavaScript.

[Открыть демо на учебном стенде](https://hse-sber.ru/hse-java-demo/)

## Запуск локально

Из корня репозитория запустите Docker Compose. Для своего локального пароля скопируйте `.env.example` в `.env` и поменяйте `DEMO_DB_PASSWORD`. При повторном запуске с существующим томом используйте пароль, с которым создавали эту базу.

```bash
docker compose up --build -d
```

Откройте [доску заметок](http://localhost:8080/) и добавьте запись. На странице [«Как это работает»](http://localhost:8080/how-it-works.html) показано, как запрос доходит до PostgreSQL.

Для демонстрации перезапустите приложение командой `docker compose restart app` и обновите страницу. Запись останется на месте. PostgreSQL хранит данные в томе `pgdata`, который сохраняется и при `docker compose down`.

Если приложение не открылось, посмотрите журналы командой `docker compose logs app db`. Для остановки локального примера выполните `docker compose down`.

Для сборки JAR без Docker понадобится JDK 21. Выполните `./mvnw package` в Linux или macOS либо `mvnw.cmd package` в командной строке Windows. Wrapper скачает Maven 3.9.11 при первом запуске. Готовый файл появится в `target/demo-hse.jar`.

Dockerfile в репозитории запускает `mvn` из образа Maven. Если для сборки выбран образ только с JDK, можно скопировать `mvnw` и `.mvn/` в образ и запускать `./mvnw -B -ntp package`.

## Деплой на учебном стенде HSE

1. Примите приглашение в Dokploy и дождитесь появления проекта с приложением **Java**. Стенд выделяет проекту базу PostgreSQL и добавляет переменные `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` и `PGPASSWORD`. Оставьте их в **Environment Settings**. Приложение использует их при запуске.
2. Откройте **Java → Environment → Environment Settings** и добавьте название для панели и свободный путь будущего сайта. Подставьте свой путь в примере.

   ```dotenv
   HSE_PROJECT_NAME=My Notes Demo
   HSE_PROJECT_PATH=notes-student
   ```

3. Для репозитория, уже подключённого через **GitHub** в **General → Provider**, используются сохранённые репозиторий и ветка. Для своего открытого репозитория добавьте `HSE_REPOSITORY` с HTTPS-ссылкой и `HSE_BRANCH` с именем ветки. Для приватного репозитория требуется настроенный GitHub App с доступом к нему. [Подключение GitHub в Dokploy](https://docs.dokploy.com/docs/core/github)
4. Нажмите **Save**, дождитесь статуса **Java · можно деплоить** и нажмите **Deploy**. Когда приложение начнёт отвечать, стенд опубликует адрес. Для примера выше это `https://hse-sber.ru/notes-student/`. При открытии после простоя дайте приложению время запуститься.
5. Чтобы изменить название в панели, замените `HSE_PROJECT_NAME` и сохраните. Сайт останется по тому же адресу. Для новой версии сделайте `git push` и нажмите **Deploy**.

[Инструкция для студентов](https://hse-sber.ru/guide-student/) · [Подготовка Java-проекта](https://hse-sber.ru/guide-prepare/)

### Настройки БД для другого стенда

Подготовьте PostgreSQL во внутренней сети приложения и задайте те же переменные `PG*` в окружении. Для установок с прежней схемой приложение также принимает `DB_URL`, `DB_USER` и `DB_PASSWORD`. Если используете `DB_URL`, он должен начинаться с `jdbc:postgresql://`. Пароль задавайте в настройках окружения.

## Где смотреть код

| Файл | Назначение |
| --- | --- |
| `src/main/resources/static/index.html` | Доска заметок и форма |
| `src/main/resources/static/how-it-works.html` | Учебная страница о пути запроса |
| `src/main/resources/static/styles.css` | Общие стили страниц |
| `src/main/resources/static/app.js` | Отправка формы и загрузка списка через `fetch` |
| `src/main/java/ru/hse/demo/NoteController.java` | REST API и проверка текста |
| `src/main/java/ru/hse/demo/NoteRepository.java` | SQL-запросы через `JdbcTemplate` |
| `src/main/resources/application.properties` | Порт приложения и параметры JDBC |
| `src/main/resources/schema.sql` | Создание таблицы при старте приложения |
| `Dockerfile` | Сборка JAR командой `mvn` из Maven-образа и запуск на Java 21 |
| `compose.yaml` | Локальный запуск приложения и PostgreSQL |
| `.env.example` | Пример настройки пароля для локальной базы |

`GET /api/notes` возвращает до 20 последних записей. `POST /api/notes` принимает JSON вида `{"text":"Мой первый деплой"}` и отвечает `201 Created` с сохранённой записью. Приложение запускает `schema.sql` при каждом старте. `CREATE TABLE IF NOT EXISTS` создаёт таблицу при первом запуске и сохраняет существующие данные при повторном.

Доска общая для всех, кто может открыть ссылку. Для демонстрации используйте вымышленные заметки.
