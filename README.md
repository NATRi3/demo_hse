# demo_hse

Учебный проект для демонстрации деплоя Java-приложения из GitHub в Dokploy. На доске можно добавить заметку и увидеть её после обновления страницы. Приложение использует Java 21, Spring Boot, JDBC, PostgreSQL и обычные HTML, CSS и JavaScript.

## Запуск локально

Из корня репозитория запустите в Docker Compose:

```bash
docker compose up --build -d
```

Откройте [доску заметок](http://localhost:8080/) и добавьте запись. На странице [«Как это работает»](http://localhost:8080/how-it-works.html) показано, как запрос доходит до PostgreSQL.

Для демонстрации перезапустите приложение командой `docker compose restart app` и обновите страницу. Запись останется на месте. PostgreSQL хранит данные в томе `pgdata`, который сохраняется и при `docker compose down`.

Если приложение не открылось, посмотрите журналы командой `docker compose logs app db`. Для остановки локального примера выполните `docker compose down`.

Для сборки JAR без Docker понадобится JDK 21. Выполните `./mvnw package` в Linux или macOS либо `mvnw.cmd package` в командной строке Windows. Wrapper скачает Maven 3.9.11 при первом запуске. Готовый файл появится в `target/demo-hse.jar`.

Dockerfile в репозитории запускает `mvn` из образа Maven. Если для сборки выбран образ только с JDK, можно скопировать `mvnw` и `.mvn/` в образ и запускать `./mvnw -B -ntp package`.

## Деплой в Dokploy

1. Создайте PostgreSQL в том же проекте и на том же сервере, где будет приложение. В настройках базы задайте имя `demo_hse`, пользователя и пароль. Запустите базу и выпишите значения **Internal Host**, **Internal Port**, имя базы, пользователя и пароль. Приложение подключается по внутренней сети, поэтому внешний порт базы оставьте закрытым. [Подключение в Dokploy](https://docs.dokploy.com/docs/core/databases/connection)
2. Создайте **Application** с провайдером **GitHub**. Выберите `NATRi3/demo_hse` и ветку `main`. Укажите **Build Path** `/`. Для доступа к приватному репозиторию добавьте его в список репозиториев, доступных GitHub App вашей установки Dokploy. [Подключение GitHub](https://docs.dokploy.com/docs/core/github)
3. Выберите **Build Type** → **Dockerfile**. Укажите **Dockerfile Path** `Dockerfile` и **Docker Context Path** `.`. Поле **Docker Build Stage** оставьте пустым. [Типы сборки в Dokploy](https://docs.dokploy.com/docs/core/applications/build-type)
4. В разделе **Environment** приложения укажите параметры ниже. Используйте значения базы из первого шага. Сохраните изменения.

   ```dotenv
   DB_URL=jdbc:postgresql://INTERNAL_HOST:5432/demo_hse
   DB_USER=POSTGRES_USER
   DB_PASSWORD=POSTGRES_PASSWORD
   ```

   Замените `INTERNAL_HOST`, `POSTGRES_USER` и `POSTGRES_PASSWORD`. Если **Internal Port** или имя базы отличаются от примера, подставьте их в `DB_URL`. Храните пароль в настройках Dokploy.

5. Нажмите **Deploy**. В разделе **Domains** задайте домен с путём `/` и **Container Port** `8080`. Откройте полученную ссылку, добавьте тестовую заметку и обновите страницу. [Домены в Dokploy](https://docs.dokploy.com/docs/core/domains)
6. После показа нажмите **Stop** у приложения, если оно пока не нужно.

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

`GET /api/notes` возвращает до 20 последних записей. `POST /api/notes` принимает JSON вида `{"text":"Мой первый деплой"}` и отвечает `201 Created` с сохранённой записью. Приложение запускает `schema.sql` при каждом старте. `CREATE TABLE IF NOT EXISTS` создаёт таблицу при первом запуске и сохраняет существующие данные при повторном.

Доска общая для всех, кто может открыть ссылку. Для демонстрации используйте вымышленные заметки.
