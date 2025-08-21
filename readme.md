# btlz-wb-test #

## Описание #

Приложение реализует функциональность получения тарифов коробов из Wildberries API и записи этих тарифов в произвольное количество Google таблиц.

## Предварительные условия #

Для работы приложения требуются:

1. Docker Engine
2. Токен доступа к Wildberries API
3. Аутентификационные данные для сервисного аккаунта Google (email + private key)

## Создание сервисного аккаунта #

Для доступа к Google Sheets требуется создать сервисный аккаунт в Google Cloud Console.

1. Откройте Google Cloud Console → ваш проект.
2. Включите **Google Sheets API** (APIs & Services → Library → Enable).
3. Перейдите в **IAM & Admin → Service Accounts** → **Create Service Account**.
4. Задайте имя аккаунта, нажмите **Create**.
5. Пропустите права (или оставьте default) → **Done**.
6. В сервисном аккаунте → **Keys → Add Key → Create new key → JSON**.
7. Скачайте JSON с `client_email` и `private_key`.
8. Откройте нужную таблицу → **Share → Добавить пользователя**.
9. Введите `client_email`, дайте права **Editor**.

## Запуск приложения #

1. Создайте конфигурационный файл .env на основе шаблона example.env и инициализируйте переменные требуемыми значениями

2. Выполните следующую команду в папке проекта:

```
docker compose up -d
```
