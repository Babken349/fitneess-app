# Backend API — документация для Frontend

Дата: 2026-11-29T11:18:33.898Z

Backend: /mnt/c/Users/user/Desktop/site_html/Python_project/fitness/app

Frontend: /mnt/c/Users/user/Desktop/site_html/Python_project/front

## Общая статистика

- Python-файлов: 154
- Endpoints: 153
- Схем: 80
- Моделей: 30
- Services: 192
- Repositories: 207

> Отчёт построен статическим анализом. Все предположения необходимо проверить с backend-разработчиком.

# 1. API ENDPOINTS

## GET /

- Файл: `api/v1/achievement.py`
- Строка: 17
- Функция: `get_all_achievements`
- Router: `router`
- Response model: `list[AchievementResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | Annotated[int, Query(ge=0)] | unknown | Нет | 0 |
| limit | Annotated[int, Query(ge=1, le=100)] | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_all`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{achievement_id}

- Файл: `api/v1/achievement.py`
- Строка: 26
- Функция: `get_achievement_by_id`
- Router: `router`
- Response model: `AchievementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| achievement_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /

- Файл: `api/v1/achievement.py`
- Строка: 34
- Функция: `create_achievement`
- Router: `router`
- Response model: `AchievementResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | AchievementCreate | body (предположение) | Да | — |
| admin | User | dependency | Нет | Depends(require_admin) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_achievement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{achievement_id}

- Файл: `api/v1/achievement.py`
- Строка: 43
- Функция: `update_achievement`
- Router: `router`
- Response model: `AchievementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| achievement_id | int | query (предположение) | Да | — |
| data | AchievementUpdate | body (предположение) | Да | — |
| admin | User | dependency | Нет | Depends(require_admin) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_achievement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{achievement_id}

- Файл: `api/v1/achievement.py`
- Строка: 53
- Функция: `deactivate_achievement`
- Router: `router`
- Response model: `AchievementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| achievement_id | int | query (предположение) | Да | — |
| admin | User | dependency | Нет | Depends(require_admin) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.deactivate_achievement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /login

- Файл: `api/v1/auth.py`
- Строка: 24
- Функция: `login`
- Router: `router`
- Response model: `Token`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| credentials | UserLogin | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.login`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /refresh

- Файл: `api/v1/auth.py`
- Строка: 40
- Функция: `refresh_token`
- Router: `router`
- Response model: `Token`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | RefreshTokenRequest | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.refresh_token`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /logout

- Файл: `api/v1/auth.py`
- Строка: 55
- Функция: `logout`
- Router: `router`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | RefreshTokenRequest | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.logout`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /logout-all

- Файл: `api/v1/auth.py`
- Строка: 72
- Функция: `logout_all`
- Router: `router`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.logout_all`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /measurements

- Файл: `api/v1/body_measurement.py`
- Строка: 19
- Функция: `create_measurement`
- Router: `router`
- Response model: `BodyMeasurementResponse`
- HTTP status: `201`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | BodyMeasurementCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_measurement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /measurements

- Файл: `api/v1/body_measurement.py`
- Строка: 28
- Функция: `get_my_measurements`
- Router: `router`
- Response model: `list[BodyMeasurementResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_measurements`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /measurements/{measurement_id}

- Файл: `api/v1/body_measurement.py`
- Строка: 38
- Функция: `get_measurement_by_id`
- Router: `router`
- Response model: `BodyMeasurementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| measurement_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /measurements/{measurement_id}

- Файл: `api/v1/body_measurement.py`
- Строка: 47
- Функция: `update_measurement`
- Router: `router`
- Response model: `BodyMeasurementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| measurement_id | int | query (предположение) | Да | — |
| data | BodyMeasurementUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_measurement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /measurements/{measurement_id}

- Файл: `api/v1/body_measurement.py`
- Строка: 57
- Функция: `delete_measurement`
- Router: `router`
- HTTP status: `204`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| measurement_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_measurement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /weights

- Файл: `api/v1/body_weight.py`
- Строка: 19
- Функция: `create_weight`
- Router: `router`
- Response model: `BodyWeightResponse`
- HTTP status: `201`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | BodyWeightCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_weight`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /weights

- Файл: `api/v1/body_weight.py`
- Строка: 28
- Функция: `get_my_weights`
- Router: `router`
- Response model: `PaginatedResponse[BodyWeightResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `BodyWeightResponse.model_validate`
- `router.get`
- `service.get_my_weights`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /weights/{weight_id}

- Файл: `api/v1/body_weight.py`
- Строка: 43
- Функция: `get_weight_by_id`
- Router: `router`
- Response model: `BodyWeightResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| weight_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /weights/{weight_id}

- Файл: `api/v1/body_weight.py`
- Строка: 52
- Функция: `update_weight`
- Router: `router`
- Response model: `BodyWeightResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| weight_id | int | query (предположение) | Да | — |
| data | BodyWeightUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_weight`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /weights/{weight_id}

- Файл: `api/v1/body_weight.py`
- Строка: 62
- Функция: `delete_weight`
- Router: `router`
- HTTP status: `204`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| weight_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_weight`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /availability

- Файл: `api/v1/calendar_availability.py`
- Строка: 29
- Функция: `create_or_update_availability`
- Router: `router`
- Response model: `CalendarAvailabilityResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | CalendarAvailabilityCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_or_update`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /availability/{availability_id}

- Файл: `api/v1/calendar_availability.py`
- Строка: 45
- Функция: `update_availability`
- Router: `router`
- Response model: `CalendarAvailabilityResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| availability_id | int | query (предположение) | Да | — |
| data | CalendarAvailabilityUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /availability/{availability_id}

- Файл: `api/v1/calendar_availability.py`
- Строка: 63
- Функция: `delete_availability`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| availability_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /availability/me

- Файл: `api/v1/calendar_availability.py`
- Строка: 79
- Функция: `get_my_calendar`
- Router: `router`
- Response model: `list[CalendarAvailabilityResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| start_date | date | unknown | Да | — |
| end_date | date | unknown | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_calendar`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /availability/friend/{friend_id}

- Файл: `api/v1/calendar_availability.py`
- Строка: 97
- Функция: `get_friend_calendar`
- Router: `router`
- Response model: `list[CalendarAvailabilityResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| friend_id | int | query (предположение) | Да | — |
| start_date | date | unknown | Да | — |
| end_date | date | unknown | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_friend_calendar`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /test-email

- Файл: `api/v1/email.py`
- Строка: 14
- Функция: `test_email`
- Router: `router`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| admin | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `email_service.send_email`
- `result.get`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /send

- Файл: `api/v1/email_verification.py`
- Строка: 20
- Функция: `send_verification_email`
- Router: `router`
- Response model: `EmailVerificationResponse`
- HTTP status: `status.HTTP_202_ACCEPTED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.send_verification_email`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /verify

- Файл: `api/v1/email_verification.py`
- Строка: 35
- Функция: `verify_email`
- Router: `router`
- Response model: `EmailVerificationResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| token | str | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.verify_email`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST 

- Файл: `api/v1/exercise.py`
- Строка: 29
- Функция: `create_exercise`
- Router: `router`
- Response model: `ExerciseResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_data | ExerciseCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `exercise_service.create_exercise`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET 

- Файл: `api/v1/exercise.py`
- Строка: 48
- Функция: `get_exercises`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_all`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /filter

- Файл: `api/v1/exercise.py`
- Строка: 69
- Функция: `get_exercises_by_filter`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| muscle_group_id | int | query (предположение) | Да | — |
| equipment_id | int | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_by_muscle_group_and_equipment`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{exercise_id}

- Файл: `api/v1/exercise.py`
- Строка: 93
- Функция: `get_exercise`
- Router: `router`
- Response model: `ExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_by_id`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{exercise_id}

- Файл: `api/v1/exercise.py`
- Строка: 111
- Функция: `update_exercise`
- Router: `router`
- Response model: `ExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_id | int | query (предположение) | Да | — |
| exercise_data | ExerciseUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `exercise_service.update_exercise`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{exercise_id}

- Файл: `api/v1/exercise.py`
- Строка: 132
- Функция: `delete_exercise`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `exercise_service.delete_exercise`
- `router.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{exercise_id}/archive

- Файл: `api/v1/exercise.py`
- Строка: 153
- Функция: `archive_exercise`
- Router: `router`
- Response model: `ExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `exercise_service.archive_exercise`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{exercise_id}/unarchive

- Файл: `api/v1/exercise.py`
- Строка: 172
- Функция: `unarchive_exercise`
- Router: `router`
- Response model: `ExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `exercise_service.unarchive_exercise`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /status/active

- Файл: `api/v1/exercise.py`
- Строка: 191
- Функция: `get_active_exercises`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_active`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /status/archived

- Файл: `api/v1/exercise.py`
- Строка: 211
- Функция: `get_archived_exercises`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_archived`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /muscle-group/{muscle_group_id}

- Файл: `api/v1/exercise.py`
- Строка: 231
- Функция: `get_exercises_by_muscle_group`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| muscle_group_id | int | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_by_muscle_group`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /equipment/{equipment_id}

- Файл: `api/v1/exercise.py`
- Строка: 253
- Функция: `get_exercises_by_equipment`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| equipment_id | int | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.get_by_equipment`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /search/name

- Файл: `api/v1/exercise.py`
- Строка: 275
- Функция: `search_exercises`
- Router: `router`
- Response model: `list[ExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| name | str | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `exercise_service.search_by_name`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /workout-sessions/{session_id}/exercises

- Файл: `api/v1/exercise_log.py`
- Строка: 27
- Функция: `create_exercise_log`
- Router: `router`
- Response model: `ExerciseLogResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| data | ExerciseLogCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `exercise_log_service.create_exercise_log`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-sessions/{session_id}/exercises

- Файл: `api/v1/exercise_log.py`
- Строка: 45
- Функция: `get_session_exercises`
- Router: `router`
- Response model: `list[ExerciseLogResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `exercise_log_service.get_by_session`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /exercise-logs/{exercise_log_id}

- Файл: `api/v1/exercise_log.py`
- Строка: 61
- Функция: `get_exercise_log`
- Router: `router`
- Response model: `ExerciseLogResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_log_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `exercise_log_service.get_by_id`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /exercise-logs/{exercise_log_id}

- Файл: `api/v1/exercise_log.py`
- Строка: 77
- Функция: `update_exercise_log`
- Router: `router`
- Response model: `ExerciseLogResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_log_id | int | query (предположение) | Да | — |
| data | ExerciseLogUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `exercise_log_service.update_exercise_log`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /exercise-logs/{exercise_log_id}

- Файл: `api/v1/exercise_log.py`
- Строка: 95
- Функция: `delete_exercise_log`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_log_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `exercise_log_service.delete_exercise_log`
- `router.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /

- Файл: `api/v1/friendship.py`
- Строка: 30
- Функция: `send_request`
- Router: `router`
- Response model: `FriendshipResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | FriendshipCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.send_request`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{friendship_id}

- Файл: `api/v1/friendship.py`
- Строка: 50
- Функция: `get_by_id`
- Router: `router`
- Response model: `FriendshipResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| friendship_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{friendship_id}/accept

- Файл: `api/v1/friendship.py`
- Строка: 70
- Функция: `accept_request`
- Router: `router`
- Response model: `FriendshipResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| friendship_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.accept_request`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{friendship_id}/reject

- Файл: `api/v1/friendship.py`
- Строка: 90
- Функция: `reject_request`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| friendship_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.reject_request`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{friendship_id}

- Файл: `api/v1/friendship.py`
- Строка: 110
- Функция: `delete_friend`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| friendship_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_friend`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me/friends

- Файл: `api/v1/friendship.py`
- Строка: 130
- Функция: `get_friends`
- Router: `router`
- Response model: `list[FriendshipResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_friends`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me/requests/incoming

- Файл: `api/v1/friendship.py`
- Строка: 152
- Функция: `get_incoming_requests`
- Router: `router`
- Response model: `list[FriendshipResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_incoming_requests`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me/requests/outgoing

- Файл: `api/v1/friendship.py`
- Строка: 174
- Функция: `get_outgoing_requests`
- Router: `router`
- Response model: `list[FriendshipResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_outgoing_requests`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /forgot-password

- Файл: `api/v1/password_reset.py`
- Строка: 23
- Функция: `forgot_password`
- Router: `router`
- HTTP status: `status.HTTP_202_ACCEPTED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | ForgotPassword | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `password_reset_service.request_password_reset`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /reset-password

- Файл: `api/v1/password_reset.py`
- Строка: 49
- Функция: `reset_password`
- Router: `router`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | ResetPassword | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `password_reset_service.reset_password`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /premium

- Файл: `api/v1/payment.py`
- Строка: 26
- Функция: `create_premium_payment`
- Router: `router`
- Response model: `PaymentCreateResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| payment_service | PaymentService | dependency | Нет | Depends(get_payment_service) |

### Связанные вызовы

- `payment_service.create_payment`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /photos

- Файл: `api/v1/progress_photo.py`
- Строка: 19
- Функция: `create_photo`
- Router: `router`
- Response model: `ProgressPhotoResponse`
- HTTP status: `201`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | ProgressPhotoCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_photo`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /photos

- Файл: `api/v1/progress_photo.py`
- Строка: 28
- Функция: `get_my_photos`
- Router: `router`
- Response model: `list[ProgressPhotoResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_photos`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /photos/{photo_id}

- Файл: `api/v1/progress_photo.py`
- Строка: 38
- Функция: `get_photo_by_id`
- Router: `router`
- Response model: `ProgressPhotoResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| photo_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /photos/{photo_id}

- Файл: `api/v1/progress_photo.py`
- Строка: 47
- Функция: `update_photo`
- Router: `router`
- Response model: `ProgressPhotoResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| photo_id | int | query (предположение) | Да | — |
| data | ProgressPhotoUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_photo`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /photos/{photo_id}

- Файл: `api/v1/progress_photo.py`
- Строка: 57
- Функция: `delete_photo`
- Router: `router`
- HTTP status: `204`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| photo_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_photo`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /user-supplements/{user_supplement_id}/reminders

- Файл: `api/v1/reminder.py`
- Строка: 26
- Функция: `create_reminder`
- Router: `router`
- Response model: `ReminderResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| data | ReminderCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_reminder`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /user-supplements/{user_supplement_id}/reminders

- Файл: `api/v1/reminder.py`
- Строка: 44
- Функция: `get_reminders_by_user_supplement`
- Router: `router`
- Response model: `list[ReminderResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_user_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-reminders

- Файл: `api/v1/reminder.py`
- Строка: 64
- Функция: `get_my_reminders`
- Router: `router`
- Response model: `list[ReminderResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_reminders`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-reminders/active

- Файл: `api/v1/reminder.py`
- Строка: 82
- Функция: `get_active_reminders`
- Router: `router`
- Response model: `list[ReminderResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_active_reminders`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-reminders/{reminder_id}

- Файл: `api/v1/reminder.py`
- Строка: 96
- Функция: `get_reminder_by_id`
- Router: `router`
- Response model: `ReminderResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| reminder_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /supplement-reminders/{reminder_id}

- Файл: `api/v1/reminder.py`
- Строка: 112
- Функция: `update_reminder`
- Router: `router`
- Response model: `ReminderResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| reminder_id | int | query (предположение) | Да | — |
| data | ReminderUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_reminder`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /supplement-reminders/{reminder_id}/activate

- Файл: `api/v1/reminder.py`
- Строка: 130
- Функция: `activate_reminder`
- Router: `router`
- Response model: `ReminderResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| reminder_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.activate_reminder`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /supplement-reminders/{reminder_id}/deactivate

- Файл: `api/v1/reminder.py`
- Строка: 146
- Функция: `deactivate_reminder`
- Router: `router`
- Response model: `ReminderResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| reminder_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.deactivate_reminder`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /supplement-reminders/{reminder_id}

- Файл: `api/v1/reminder.py`
- Строка: 162
- Функция: `delete_reminder`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| reminder_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_reminder`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /sleep

- Файл: `api/v1/research_analytics.py`
- Строка: 35
- Функция: `get_sleep_analytics`
- Router: `router`
- Response model: `SleepAnalyticsRead`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| date_from | date | query | Нет | Query(...) |
| date_to | date | query | Нет | Query(...) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(require_research_access) |

### Связанные вызовы

- `SleepAnalyticsService.get_analytics`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /exercise-logs/{exercise_log_id}/sets

- Файл: `api/v1/set_log.py`
- Строка: 29
- Функция: `create_set`
- Router: `router`
- Response model: `SetLogResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_log_id | int | query (предположение) | Да | — |
| data | SetLogCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `set_log_service.create_set`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /exercise-logs/{exercise_log_id}/sets

- Файл: `api/v1/set_log.py`
- Строка: 47
- Функция: `get_sets`
- Router: `router`
- Response model: `list[SetLogResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| exercise_log_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `set_log_service.get_by_exercise_log`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /sets/{set_log_id}

- Файл: `api/v1/set_log.py`
- Строка: 63
- Функция: `get_set`
- Router: `router`
- Response model: `SetLogResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| set_log_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `set_log_service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /sets/{set_log_id}

- Файл: `api/v1/set_log.py`
- Строка: 79
- Функция: `update_set`
- Router: `router`
- Response model: `SetLogResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| set_log_id | int | query (предположение) | Да | — |
| data | SetLogUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `set_log_service.update_set`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /sets/{set_log_id}

- Файл: `api/v1/set_log.py`
- Строка: 97
- Функция: `delete_set`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| set_log_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `set_log_service.delete_set`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /

- Файл: `api/v1/sleep.py`
- Строка: 25
- Функция: `create_sleep`
- Router: `router`
- Response model: `SleepRead`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| payload | SleepCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `service.create`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /

- Файл: `api/v1/sleep.py`
- Строка: 44
- Функция: `list_sleep`
- Router: `router`
- Response model: `PaginatedResponse[SleepRead]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| date_from | date \| None | query | Нет | Query(default=None) |
| date_to | date \| None | query | Нет | Query(default=None) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `SleepRead.model_validate`
- `router.get`
- `service.list_entries`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{sleep_id}

- Файл: `api/v1/sleep.py`
- Строка: 72
- Функция: `get_sleep`
- Router: `router`
- Response model: `SleepRead`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| sleep_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `SleepService.get_one`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{sleep_id}

- Файл: `api/v1/sleep.py`
- Строка: 84
- Функция: `update_sleep`
- Router: `router`
- Response model: `SleepRead`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| sleep_id | int | query (предположение) | Да | — |
| payload | SleepUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `service.update`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{sleep_id}

- Файл: `api/v1/sleep.py`
- Строка: 108
- Функция: `delete_sleep`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| sleep_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | не указано | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `SleepService.delete`
- `router.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST 

- Файл: `api/v1/study_state.py`
- Строка: 21
- Функция: `create_study_state`
- Router: `router`
- Response model: `StudyStateResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | StudyStateCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `study_state_service.create`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET 

- Файл: `api/v1/study_state.py`
- Строка: 33
- Функция: `get_my_study_states`
- Router: `router`
- Response model: `list[StudyStateResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `study_state_service.get_my_states`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{study_state_id}

- Файл: `api/v1/study_state.py`
- Строка: 51
- Функция: `get_study_state`
- Router: `router`
- Response model: `StudyStateResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| study_state_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `study_state_service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{study_state_id}

- Файл: `api/v1/study_state.py`
- Строка: 67
- Функция: `delete_study_state`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| study_state_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `study_state_service.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST 

- Файл: `api/v1/study_test_result.py`
- Строка: 24
- Функция: `create_study_test_result`
- Router: `router`
- Response model: `StudyTestResultResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | StudyTestResultCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `study_test_result_service.create`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET 

- Файл: `api/v1/study_test_result.py`
- Строка: 40
- Функция: `get_my_test_results`
- Router: `router`
- Response model: `list[StudyTestResultResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `study_test_result_service.get_my_results`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{result_id}

- Файл: `api/v1/study_test_result.py`
- Строка: 58
- Функция: `get_study_test_result`
- Router: `router`
- Response model: `StudyTestResultResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| result_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `study_test_result_service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{result_id}

- Файл: `api/v1/study_test_result.py`
- Строка: 74
- Функция: `delete_study_test_result`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| result_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `study_test_result_service.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /supplement-intakes

- Файл: `api/v1/supplement_intake.py`
- Строка: 30
- Функция: `create_intake`
- Router: `router`
- Response model: `SupplementIntakeResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | SupplementIntakeCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_intake`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-intakes

- Файл: `api/v1/supplement_intake.py`
- Строка: 46
- Функция: `get_my_intakes`
- Router: `router`
- Response model: `list[SupplementIntakeResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_intakes`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-intakes/date-range

- Файл: `api/v1/supplement_intake.py`
- Строка: 66
- Функция: `get_intakes_by_date_range`
- Router: `router`
- Response model: `list[SupplementIntakeResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| start_at | datetime | unknown | Да | — |
| end_at | datetime | unknown | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_intakes_by_date_range`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-intakes/status/{intake_status}

- Файл: `api/v1/supplement_intake.py`
- Строка: 84
- Функция: `get_intakes_by_status`
- Router: `router`
- Response model: `list[SupplementIntakeResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| intake_status | str | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_status`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /supplement-intakes/{intake_id}

- Файл: `api/v1/supplement_intake.py`
- Строка: 104
- Функция: `get_intake_by_id`
- Router: `router`
- Response model: `SupplementIntakeResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| intake_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /user-supplements/{user_supplement_id}/intakes

- Файл: `api/v1/supplement_intake.py`
- Строка: 120
- Функция: `get_intakes_by_user_supplement`
- Router: `router`
- Response model: `list[SupplementIntakeResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_user_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /supplement-intakes/{intake_id}

- Файл: `api/v1/supplement_intake.py`
- Строка: 140
- Функция: `update_intake`
- Router: `router`
- Response model: `SupplementIntakeResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| intake_id | int | query (предположение) | Да | — |
| data | SupplementIntakeUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_intake`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /supplement-intakes/{intake_id}

- Файл: `api/v1/supplement_intake.py`
- Строка: 158
- Функция: `delete_intake`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| intake_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_intake`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /

- Файл: `api/v1/supplements.py`
- Строка: 24
- Функция: `create_supplement`
- Router: `router`
- Response model: `SupplementResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | SupplementCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /

- Файл: `api/v1/supplements.py`
- Строка: 38
- Функция: `get_all_supplements`
- Router: `router`
- Response model: `list[SupplementResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_all`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{supplement_id}

- Файл: `api/v1/supplements.py`
- Строка: 54
- Функция: `get_supplement_by_id`
- Router: `router`
- Response model: `SupplementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| supplement_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{supplement_id}

- Файл: `api/v1/supplements.py`
- Строка: 68
- Функция: `update_supplement`
- Router: `router`
- Response model: `SupplementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| supplement_id | int | query (предположение) | Да | — |
| data | SupplementUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{supplement_id}

- Файл: `api/v1/supplements.py`
- Строка: 84
- Функция: `delete_supplement`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| supplement_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me

- Файл: `api/v1/user_achievement.py`
- Строка: 15
- Функция: `get_my_achievements`
- Router: `router`
- Response model: `list[UserAchievementResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_achievements`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{user_achievement_id}

- Файл: `api/v1/user_achievement.py`
- Строка: 25
- Функция: `get_my_achievement_by_id`
- Router: `router`
- Response model: `UserAchievementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_achievement_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /user-supplements

- Файл: `api/v1/user_supplements.py`
- Строка: 24
- Функция: `create_user_supplement`
- Router: `router`
- Response model: `UserSupplementResponse`
- HTTP status: `201`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| data | UserSupplementCreate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `service.create_user_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /user-supplements

- Файл: `api/v1/user_supplements.py`
- Строка: 40
- Функция: `get_my_supplements`
- Router: `router`
- Response model: `list[UserSupplementResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_my_supplements`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /user-supplements/{user_supplement_id}

- Файл: `api/v1/user_supplements.py`
- Строка: 58
- Функция: `get_user_supplement_by_id`
- Router: `router`
- Response model: `UserSupplementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /user-supplements/{user_supplement_id}

- Файл: `api/v1/user_supplements.py`
- Строка: 74
- Функция: `update_user_supplement`
- Router: `router`
- Response model: `UserSupplementResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| data | UserSupplementUpdate | body (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.patch`
- `service.update_user_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /user-supplements/{user_supplement_id}

- Файл: `api/v1/user_supplements.py`
- Строка: 92
- Функция: `delete_user_supplement`
- Router: `router`
- HTTP status: `204`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_supplement_id | int | query (предположение) | Да | — |
| current_user | User | dependency | Нет | Depends(get_current_user) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.delete`
- `service.delete_user_supplement`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me

- Файл: `api/v1/users.py`
- Строка: 16
- Функция: `get_my_profile`
- Router: `router`
- Response model: `UserResponse`
- HTTP status: `200`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /register

- Файл: `api/v1/users.py`
- Строка: 21
- Функция: `user_register`
- Router: `router`
- Response model: `UserResponse`
- HTTP status: `201`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_db | UserCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.post`
- `users_service.create_user`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /admin-panel

- Файл: `api/v1/users.py`
- Строка: 31
- Функция: `get_admin_panel`
- Router: `router`
- Response model: `UserResponse`
- HTTP status: `200`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(require_admin) |

### Связанные вызовы

- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /premium-content

- Файл: `api/v1/users.py`
- Строка: 36
- Функция: `get_premium_status`
- Router: `router`
- Response model: `UserResponse`
- HTTP status: `200`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| current_user | User | dependency | Нет | Depends(require_premium) |

### Связанные вызовы

- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /refresh

- Файл: `api/v1/users.py`
- Строка: 41
- Функция: `refresh_access_token`
- Router: `router`
- Response model: `Token`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| token_data | RefreshTokenRequest | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.refresh_token`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /logout

- Файл: `api/v1/users.py`
- Строка: 51
- Функция: `logout_refresh_token`
- Router: `router`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| token_data | RefreshTokenRequest | unknown | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `auth.logout`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{user_id}

- Файл: `api/v1/users.py`
- Строка: 60
- Функция: `get_user`
- Router: `router`
- Response model: `UserResponse`
- HTTP status: `200`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| user_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `router.get`
- `users_service.get_user_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /programs/{program_id}/days

- Файл: `api/v1/workout_day.py`
- Строка: 29
- Функция: `create_day`
- Router: `router`
- Response model: `WorkoutDayResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| day_data | WorkoutDayCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.create_day`
- `router.post`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /programs/{program_id}/days

- Файл: `api/v1/workout_day.py`
- Строка: 51
- Функция: `get_days_by_program`
- Router: `router`
- Response model: `list[WorkoutDayResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.get_days_by_program`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /programs/{program_id}/days/active

- Файл: `api/v1/workout_day.py`
- Строка: 67
- Функция: `get_active_days_by_program`
- Router: `router`
- Response model: `list[WorkoutDayResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.get_active_days`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /programs/{program_id}/days/archived

- Файл: `api/v1/workout_day.py`
- Строка: 83
- Функция: `get_archived_days_by_program`
- Router: `router`
- Response model: `list[WorkoutDayResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.get_archived_days`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /days/search

- Файл: `api/v1/workout_day.py`
- Строка: 105
- Функция: `search_days`
- Router: `router`
- Response model: `list[WorkoutDayResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| name | str | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.search_days`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /days/{day_id}

- Файл: `api/v1/workout_day.py`
- Строка: 121
- Функция: `get_day_by_id`
- Router: `router`
- Response model: `WorkoutDayResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.get_day_by_id`
- `router.get`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /days/{day_id}

- Файл: `api/v1/workout_day.py`
- Строка: 141
- Функция: `update_day`
- Router: `router`
- Response model: `WorkoutDayResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| day_id | int | query (предположение) | Да | — |
| day_data | WorkoutDayUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.update_day`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /days/{day_id}/archive

- Файл: `api/v1/workout_day.py`
- Строка: 163
- Функция: `archive_day`
- Router: `router`
- Response model: `WorkoutDayResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.archive_day`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /days/{day_id}/unarchive

- Файл: `api/v1/workout_day.py`
- Строка: 179
- Функция: `unarchive_day`
- Router: `router`
- Response model: `WorkoutDayResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.unarchive_day`
- `router.patch`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /days/{day_id}

- Файл: `api/v1/workout_day.py`
- Строка: 199
- Функция: `delete_day`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `day_service.delete_day`
- `router.delete`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /days/{workout_day_id}/exercises

- Файл: `api/v1/workout_exercise.py`
- Строка: 33
- Функция: `create_workout_exercise`
- Router: `router`
- Response model: `WorkoutExerciseResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_day_id | int | query (предположение) | Да | — |
| data | WorkoutExerciseCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `workout_exercise_service.create_workout_exercise`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /days/{workout_day_id}/exercises

- Файл: `api/v1/workout_exercise.py`
- Строка: 55
- Функция: `get_by_day`
- Router: `router`
- Response model: `list[WorkoutExerciseResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_exercise_service.get_by_day`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-exercises/{workout_exercise_id}

- Файл: `api/v1/workout_exercise.py`
- Строка: 75
- Функция: `get_workout_exercise`
- Router: `router`
- Response model: `WorkoutExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_exercise_service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-exercises/{workout_exercise_id}

- Файл: `api/v1/workout_exercise.py`
- Строка: 95
- Функция: `update_workout_exercise`
- Router: `router`
- Response model: `WorkoutExerciseResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_exercise_id | int | query (предположение) | Да | — |
| data | WorkoutExerciseUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_exercise_service.update_workout_exercise`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /workout-exercises/{workout_exercise_id}

- Файл: `api/v1/workout_exercise.py`
- Строка: 117
- Функция: `delete_workout_exercise`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_exercise_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `workout_exercise_service.delete_workout_exercise`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST /workout-programs

- Файл: `api/v1/workout_program.py`
- Строка: 25
- Функция: `create_program`
- Router: `router`
- Response model: `WorkoutProgramResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_data | CreateWorkoutProgram | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `workout_program_service.create_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/me

- Файл: `api/v1/workout_program.py`
- Строка: 47
- Функция: `get_my_programs`
- Router: `router`
- Response model: `PaginatedResponse[WorkoutProgramResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `WorkoutProgramResponse.model_validate`
- `router.get`
- `workout_program_service.get_my_programs`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/me/archived

- Файл: `api/v1/workout_program.py`
- Строка: 71
- Функция: `get_archived_by_user`
- Router: `router`
- Response model: `list[WorkoutProgramResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_program_service.get_archived_by_user`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/me/active

- Файл: `api/v1/workout_program.py`
- Строка: 85
- Функция: `get_active_by_user`
- Router: `router`
- Response model: `list[WorkoutProgramResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_program_service.get_active_by_user`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/me/{program_id}

- Файл: `api/v1/workout_program.py`
- Строка: 99
- Функция: `get_my_program`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_program_service.get_my_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/public

- Файл: `api/v1/workout_program.py`
- Строка: 115
- Функция: `get_public_programs`
- Router: `router`
- Response model: `PaginatedResponse[WorkoutProgramResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | query | Нет | Query(default=0, ge=0) |
| limit | int | query | Нет | Query(default=20, ge=1, le=100) |
| db | AsyncSession | dependency | Нет | Depends(get_db) |

### Связанные вызовы

- `WorkoutProgramResponse.model_validate`
- `router.get`
- `workout_program_service.get_public_programs`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/search

- Файл: `api/v1/workout_program.py`
- Строка: 137
- Функция: `search_programs`
- Router: `router`
- Response model: `list[WorkoutProgramResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| name | str | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_program_service.search_programs`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /workout-programs/{program_id}

- Файл: `api/v1/workout_program.py`
- Строка: 153
- Функция: `get_program_by_id`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `workout_program_service.get_accessible_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-programs/{program_id}

- Файл: `api/v1/workout_program.py`
- Строка: 169
- Функция: `update_program`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| program_data | WorkoutProgramUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_program_service.update_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-programs/{program_id}/archive

- Файл: `api/v1/workout_program.py`
- Строка: 187
- Функция: `archive_program`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_program_service.archive_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-programs/{program_id}/unarchive

- Файл: `api/v1/workout_program.py`
- Строка: 203
- Функция: `unarchive_program`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_program_service.unarchive_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-programs/{program_id}/public

- Файл: `api/v1/workout_program.py`
- Строка: 219
- Функция: `make_public`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_program_service.make_public`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /workout-programs/{program_id}/private

- Файл: `api/v1/workout_program.py`
- Строка: 235
- Функция: `make_private`
- Router: `router`
- Response model: `WorkoutProgramResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `workout_program_service.make_private`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /workout-programs/{program_id}

- Файл: `api/v1/workout_program.py`
- Строка: 251
- Функция: `delete_program`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| program_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `workout_program_service.delete_program`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## POST 

- Файл: `api/v1/workout_session.py`
- Строка: 28
- Функция: `create_session`
- Router: `router`
- Response model: `WorkoutSessionResponse`
- HTTP status: `status.HTTP_201_CREATED`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_data | WorkoutSessionCreate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.post`
- `session_service.create_session`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /me

- Файл: `api/v1/workout_session.py`
- Строка: 44
- Функция: `get_my_sessions`
- Router: `router`
- Response model: `list[WorkoutSessionResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| skip | int | unknown | Нет | 0 |
| limit | int | unknown | Нет | 20 |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `session_service.get_my_sessions`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /active

- Файл: `api/v1/workout_session.py`
- Строка: 62
- Функция: `get_active_session`
- Router: `router`
- Response model: `WorkoutSessionResponse | None`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `session_service.get_active_session`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /{session_id}

- Файл: `api/v1/workout_session.py`
- Строка: 76
- Функция: `get_session`
- Router: `router`
- Response model: `WorkoutSessionResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `session_service.get_by_id`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## GET /day/{workout_day_id}

- Файл: `api/v1/workout_session.py`
- Строка: 92
- Функция: `get_sessions_by_day`
- Router: `router`
- Response model: `list[WorkoutSessionResponse]`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| workout_day_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.get`
- `session_service.get_by_day`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{session_id}

- Файл: `api/v1/workout_session.py`
- Строка: 108
- Функция: `update_session`
- Router: `router`
- Response model: `WorkoutSessionResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| session_data | WorkoutSessionUpdate | body (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `session_service.update_session`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## PATCH /{session_id}/finish

- Файл: `api/v1/workout_session.py`
- Строка: 126
- Функция: `finish_session`
- Router: `router`
- Response model: `WorkoutSessionResponse`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.patch`
- `session_service.finish_session`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

## DELETE /{session_id}

- Файл: `api/v1/workout_session.py`
- Строка: 142
- Функция: `delete_session`
- Router: `router`
- HTTP status: `status.HTTP_204_NO_CONTENT`

### Параметры запроса

| Имя | Тип | Расположение | Обязательный | Default |
|---|---|---|---|---|
| session_id | int | query (предположение) | Да | — |
| db | AsyncSession | dependency | Нет | Depends(get_db) |
| current_user | User | dependency | Нет | Depends(get_current_user) |

### Связанные вызовы

- `router.delete`
- `session_service.delete_session`

### Что уточнить у backend-разработчика

- Точный JSON body.
- Пример JSON response.
- HTTP-коды ошибок.
- Требуется ли авторизация.
- Какие роли имеют доступ.
- Какие поля обязательны.
- Есть ли пагинация и фильтрация.
- Какой экран frontend использует endpoint.

# 2. ROUTERS

- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`
- `router` prefix: `/` tags: `[]`

## Подключение роутеров

- Router: `auth_router` prefix: `/api/v1/auth`
- Router: `users_router` prefix: `/api/v1/users`
- Router: `email_verification_router` prefix: `/api/v1/email-verification`
- Router: `password_reset_router` prefix: `/api/v1/password-reset`
- Router: `exercise_router` prefix: `/api/v1/exercises`
- Router: `workout_day_router` prefix: `/api/v1`
- Router: `workout_exercise_router` prefix: `/api/v1`
- Router: `workout_program_router` prefix: `/api/v1`
- Router: `workout_session_router` prefix: `/api/v1/workout-sessions`
- Router: `exercise_log_router` prefix: `/api/v1`
- Router: `set_log_router` prefix: `/api/v1`
- Router: `body_weights_router` prefix: `/api/v1/body`
- Router: `body_measurements_router` prefix: `/api/v1/body`
- Router: `progress_photos_router` prefix: `/api/v1/body`
- Router: `supplements_router` prefix: `/api/v1/supplements`
- Router: `user_supplements_router` prefix: `/api/v1`
- Router: `supplement_intake_router` prefix: `/api/v1`
- Router: `reminder_router` prefix: `/api/v1`
- Router: `achievements_router` prefix: `/api/v1/achievements`
- Router: `user_achievements_router` prefix: `/api/v1/user-achievements`
- Router: `friendship_router` prefix: `/api/v1/friendship`
- Router: `calendar_availability_router` prefix: `/api/v1/calendar`
- Router: `payment_router` prefix: `/api/v1/payment`
- Router: `study_state_router` prefix: `/api/v1/study-states`
- Router: `study_test_result_router` prefix: `/api/v1/study-test-results`
- Router: `sleep_router` prefix: `/api/v1/sleep`
- Router: `research_analytics_router` prefix: `/api/v1/research/analytics`
- Router: `email_router` prefix: `/api/v1/dev`

> Итоговый URL может включать несколько префиксов: префикс приложения, роутера и endpoint.

# 3. PYDANTIC SCHEMAS

## AchievementCreate

Файл: `schemas/achievement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr | Нет | Field(..., min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(default=None, max_length=500) |
| code | StrippedStr | Нет | Field(..., min_length=1, max_length=100) |
| icon_url | Annotated[str \| None, Field(max_length=500)] | Нет | None |

## AchievementUpdate

Файл: `schemas/achievement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr \| None | Нет | Field(default=None, min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(default=None, max_length=500) |
| code | StrippedStr \| None | Нет | Field(default=None, min_length=1, max_length=100) |
| icon_url | Annotated[str \| None, Field(max_length=500)] | Нет | None |
| is_active | bool \| None | Нет | None |

## AchievementResponse

Файл: `schemas/achievement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| name | str | Да | — |
| description | str \| None | Да | — |
| code | str | Да | — |
| icon_url | str \| None | Да | — |
| is_active | bool | Да | — |
| created_at | datetime | Да | — |

## Token

Файл: `schemas/auth.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| access_token | str | Да | — |
| refresh_token | str | Да | — |
| token_type | str | Нет | 'bearer' |

## RefreshTokenRequest

Файл: `schemas/auth.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| refresh_token | str | Да | — |

## ForgotPassword

Файл: `schemas/auth.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| email | EmailStr | Да | — |

## ResetPassword

Файл: `schemas/auth.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| token | str | Да | — |
| new_password | str | Нет | Field(..., min_length=8, max_length=128) |

## VerifyEmail

Файл: `schemas/auth.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| token | str | Да | — |

## BodyMeasurementCreate

Файл: `schemas/body_measurement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| chest | float \| None | Нет | Field(None, gt=0) |
| waist | float \| None | Нет | Field(None, gt=0) |
| hips | float \| None | Нет | Field(None, gt=0) |
| biceps | float \| None | Нет | Field(None, gt=0) |
| thigh | float \| None | Нет | Field(None, gt=0) |
| forearm | float \| None | Нет | Field(None, gt=0) |
| calf | float \| None | Нет | Field(None, gt=0) |

## BodyMeasurementUpdate

Файл: `schemas/body_measurement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| chest | float \| None | Нет | Field(None, gt=0) |
| waist | float \| None | Нет | Field(None, gt=0) |
| hips | float \| None | Нет | Field(None, gt=0) |
| biceps | float \| None | Нет | Field(None, gt=0) |
| thigh | float \| None | Нет | Field(None, gt=0) |
| forearm | float \| None | Нет | Field(None, gt=0) |
| calf | float \| None | Нет | Field(None, gt=0) |

## BodyMeasurementResponse

Файл: `schemas/body_measurement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| chest | float \| None | Да | — |
| waist | float \| None | Да | — |
| hips | float \| None | Да | — |
| biceps | float \| None | Да | — |
| thigh | float \| None | Да | — |
| forearm | float \| None | Да | — |
| calf | float \| None | Да | — |
| recorded_at | datetime | Да | — |

## BodyWeightCreate

Файл: `schemas/body_weight.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| weight | float | Нет | Field(..., gt=0) |

## BodyWeightUpdate

Файл: `schemas/body_weight.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| weight | float \| None | Нет | Field(None, gt=0) |

## BodyWeightResponse

Файл: `schemas/body_weight.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| weight | float | Да | — |
| recorded_at | datetime | Да | — |

## CalendarAvailabilityCreate

Файл: `schemas/calendar_availability.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| date | date | Да | — |
| is_available | bool | Нет | True |
| note | str \| None | Нет | Field(default=None, max_length=255) |

## CalendarAvailabilityUpdate

Файл: `schemas/calendar_availability.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| is_available | bool \| None | Нет | None |
| note | str \| None | Нет | Field(default=None, max_length=255) |

## CalendarAvailabilityResponse

Файл: `schemas/calendar_availability.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| date | date | Да | — |
| is_available | bool | Да | — |
| note | str \| None | Да | — |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## PaginatedResponse

Файл: `schemas/common.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| items | list[T] | Да | — |
| total | int | Да | — |
| skip | int | Да | — |
| limit | int | Да | — |

## VerifyEmailRequest

Файл: `schemas/email_verification.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| token | str | Да | — |

## ResendVerificationRequest

Файл: `schemas/email_verification.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| email | EmailStr | Да | — |

## EmailVerificationResponse

Файл: `schemas/email_verification.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| message | str | Да | — |

## ExerciseCreate

Файл: `schemas/exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr | Нет | Field(..., min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=500) |
| muscle_group_id | int \| None | Нет | None |
| equipment_id | int \| None | Нет | None |

## ExerciseUpdate

Файл: `schemas/exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr \| None | Нет | Field(None, min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=500) |
| muscle_group_id | int \| None | Нет | None |
| equipment_id | int \| None | Нет | None |

## ExerciseResponse

Файл: `schemas/exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| name | str | Да | — |
| description | str \| None | Да | — |
| muscle_group_id | int \| None | Да | — |
| equipment_id | int \| None | Да | — |
| is_archived | bool | Да | — |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## ExerciseLogCreate

Файл: `schemas/exercise_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| exercise_id | int | Да | — |
| exercise_order | int | Нет | Field(..., ge=1) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=255) |

## ExerciseLogUpdate

Файл: `schemas/exercise_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| exercise_order | int \| None | Нет | Field(None, ge=1) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=255) |

## ExerciseLogResponse

Файл: `schemas/exercise_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| workout_session_id | int | Да | — |
| exercise_id | int | Да | — |
| exercise_order | int | Да | — |
| notes | str \| None | Да | — |

## FriendshipCreate

Файл: `schemas/friendship.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| addressee_id | int | Да | — |

## FriendshipResponse

Файл: `schemas/friendship.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| requester_id | int | Да | — |
| addressee_id | int | Да | — |
| status | str | Да | — |
| created_at | datetime | Да | — |

## PaymentCreate

Файл: `schemas/payment.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| amount | Decimal | Нет | Field(gt=0, decimal_places=2) |

## PaymentResponse

Файл: `schemas/payment.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| payment_id | str | Да | — |
| amount | Decimal | Да | — |
| currency | str | Да | — |
| status | str | Да | — |
| description | str \| None | Да | — |

## PaymentCreateResponse

Файл: `schemas/payment.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| payment_id | str | Да | — |
| amount | Decimal | Да | — |
| currency | str | Да | — |
| status | str | Да | — |
| confirmation_url | str | Да | — |

## ProgressPhotoCreate

Файл: `schemas/progress_photo.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| image_url | str | Нет | Field(..., min_length=1, max_length=500) |
| notes | StrippedStr \| None | Нет | Field(default=None, max_length=255) |

## ProgressPhotoUpdate

Файл: `schemas/progress_photo.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| image_url | str \| None | Нет | Field(default=None, min_length=1, max_length=500) |
| notes | StrippedStr \| None | Нет | Field(default=None, max_length=255) |

## ProgressPhotoResponse

Файл: `schemas/progress_photo.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| image_url | str | Да | — |
| recorded_at | datetime | Да | — |
| notes | str \| None | Да | — |

## ReminderCreate

Файл: `schemas/reminder.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| user_supplement_id | int | Да | — |
| day_of_week | int | Нет | Field(..., ge=0, le=6) |
| time_of_day | time | Да | — |
| is_active | bool | Нет | True |

## ReminderUpdate

Файл: `schemas/reminder.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| day_of_week | int \| None | Нет | Field(None, ge=0, le=6) |
| time_of_day | time \| None | Нет | None |
| is_active | bool \| None | Нет | None |

## ReminderResponse

Файл: `schemas/reminder.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| user_supplement_id | int | Да | — |
| day_of_week | int | Да | — |
| time_of_day | time | Да | — |
| is_active | bool | Да | — |
| created_at | datetime | Да | — |

## SetLogCreate

Файл: `schemas/set_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| set_number | int | Нет | Field(..., ge=1) |
| actual_weight | float | Нет | Field(..., ge=0) |
| actual_reps | int | Нет | Field(..., ge=0) |
| rir | int \| None | Нет | Field(None, ge=0) |
| completed | bool | Нет | True |

## SetLogUpdate

Файл: `schemas/set_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| set_number | int \| None | Нет | Field(None, ge=1) |
| actual_weight | float \| None | Нет | Field(None, ge=0) |
| actual_reps | int \| None | Нет | Field(None, ge=0) |
| rir | int \| None | Нет | Field(None, ge=0) |
| completed | bool \| None | Нет | None |

## SetLogResponse

Файл: `schemas/set_log.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| exercise_log_id | int | Да | — |
| set_number | int | Да | — |
| actual_weight | float | Да | — |
| actual_reps | int | Да | — |
| rir | int \| None | Да | — |
| completed | bool | Да | — |

## SleepCreate

Файл: `schemas/sleep.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| sleep_date | date | Да | — |
| bedtime | time | Да | — |
| wake_time | time | Да | — |
| note | str \| None | Нет | Field(default=None, max_length=500) |

## SleepUpdate

Файл: `schemas/sleep.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| bedtime | time \| None | Нет | None |
| wake_time | time \| None | Нет | None |
| note | str \| None | Нет | Field(default=None, max_length=500) |

## SleepRead

Файл: `schemas/sleep.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| sleep_date | date | Да | — |
| bedtime | time | Да | — |
| wake_time | time | Да | — |
| duration_minutes | int | Да | — |
| note | str \| None | Да | — |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## SleepCorrelation

Файл: `schemas/sleep.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| sample_size | int | Да | — |
| rho | float \| None | Да | — |
| p_value | float \| None | Да | — |

## SleepAnalyticsRead

Файл: `schemas/sleep.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| date_from | date | Да | — |
| date_to | date | Да | — |
| sleep_entries | int | Да | — |
| participants_with_sleep | int | Да | — |
| average_sleep_minutes | float \| None | Да | — |
| concentration_pairs | int | Да | — |
| sleep_concentration | SleepCorrelation | Да | — |
| test_score_pairs | int | Да | — |
| sleep_test_score | SleepCorrelation | Да | — |

## StudyStateCreate

Файл: `schemas/study_state.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| concentration | int | Нет | Field(ge=1, le=5) |
| energy | int \| None | Нет | Field(default=None, ge=1, le=5) |
| fatigue | int \| None | Нет | Field(default=None, ge=1, le=5) |
| motivation | int \| None | Нет | Field(default=None, ge=1, le=5) |
| subject | str | Нет | Field(default='', max_length=100) |
| duration_minutes | int \| None | Нет | Field(default=None, ge=1, le=720) |
| notes | str \| None | Нет | Field(default=None, max_length=1000) |

## StudyStateResponse

Файл: `schemas/study_state.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| concentration | int | Да | — |
| energy | int \| None | Нет | None |
| fatigue | int \| None | Нет | None |
| motivation | int \| None | Нет | None |
| subject | str | Да | — |
| duration_minutes | int \| None | Да | — |
| notes | str \| None | Да | — |
| recorded_at | datetime | Да | — |

## StudyTestResultCreate

Файл: `schemas/study_test_result.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| exam_type | str | Нет | Field(min_length=1, max_length=20) |
| subject | str | Нет | Field(min_length=1, max_length=100) |
| score | int | Нет | Field(ge=0) |
| max_score | int | Нет | Field(gt=0) |
| duration_minutes | int \| None | Нет | Field(default=None, gt=0) |
| notes | str \| None | Нет | Field(default=None, max_length=1000) |

## StudyTestResultResponse

Файл: `schemas/study_test_result.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| exam_type | str | Да | — |
| subject | str | Да | — |
| score | int | Да | — |
| max_score | int | Да | — |
| duration_minutes | int \| None | Да | — |
| notes | str \| None | Да | — |
| tested_at | datetime | Да | — |

## SupplementIntakeCreate

Файл: `schemas/supplement_intake.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| user_supplement_id | int | Да | — |
| scheduled_at | datetime \| None | Нет | None |
| taken_at | datetime \| None | Нет | None |
| status | StrippedStr | Нет | Field(default='taken', max_length=20) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=500) |

## SupplementIntakeUpdate

Файл: `schemas/supplement_intake.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| scheduled_at | datetime \| None | Нет | None |
| taken_at | datetime \| None | Нет | None |
| status | StrippedStr \| None | Нет | Field(None, max_length=20) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=500) |

## SupplementIntakeResponse

Файл: `schemas/supplement_intake.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| user_supplement_id | int | Да | — |
| scheduled_at | datetime \| None | Да | — |
| taken_at | datetime \| None | Да | — |
| status | str | Да | — |
| notes | str \| None | Да | — |
| created_at | datetime | Да | — |

## SupplementCreate

Файл: `schemas/supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr | Нет | Field(..., max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=500) |
| category | StrippedStr \| None | Нет | Field(None, max_length=50) |

## SupplementUpdate

Файл: `schemas/supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr \| None | Нет | Field(None, max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=500) |
| category | StrippedStr \| None | Нет | Field(None, max_length=50) |

## SupplementResponse

Файл: `schemas/supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| name | StrippedStr | Нет | Field(..., max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=500) |
| category | StrippedStr \| None | Нет | Field(None, max_length=50) |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## UserAchievementCreate

Файл: `schemas/user_achievement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| achievement_id | int | Да | — |

## UserAchievementResponse

Файл: `schemas/user_achievement.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| achievement_id | int | Да | — |
| earned_at | datetime | Да | — |

## UserSupplementCreate

Файл: `schemas/user_supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| supplement_id | int | Да | — |
| dosage | StrippedStr \| None | Нет | Field(None, max_length=50) |
| frequency | StrippedStr \| None | Нет | Field(None, max_length=50) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=255) |

## UserSupplementUpdate

Файл: `schemas/user_supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| dosage | StrippedStr \| None | Нет | Field(None, max_length=50) |
| frequency | StrippedStr \| None | Нет | Field(None, max_length=50) |
| notes | StrippedStr \| None | Нет | Field(None, max_length=255) |
| is_active | bool \| None | Нет | None |

## UserSupplementResponse

Файл: `schemas/user_supplements.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| supplement_id | int | Да | — |
| dosage | str \| None | Да | — |
| frequency | str \| None | Да | — |
| started_at | datetime | Да | — |
| notes | str \| None | Да | — |
| is_active | bool | Да | — |

## UserCreate

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| login | StrippedStr | Нет | Field(..., min_length=4, max_length=50) |
| email | EmailStr | Да | — |
| password | str | Нет | Field(..., min_length=8, max_length=128) |

## UserLogin

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| identifier | StrippedStr | Нет | Field(..., min_length=1, max_length=255) |
| password | str | Нет | Field(..., min_length=1, max_length=128) |

## UserResponse

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| login | str | Да | — |
| email | EmailStr | Да | — |
| display_name | str \| None | Нет | None |
| avatar_url | HttpUrl \| None | Нет | None |
| bio | str \| None | Нет | None |
| is_active | bool | Да | — |
| is_verified | bool | Да | — |
| role | UserRole | Да | — |
| last_login | datetime \| None | Нет | None |
| premium_until | datetime \| None | Нет | None |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## UserUpdate

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| display_name | StrippedStr \| None | Нет | Field(default=None, max_length=100) |
| avatar_url | HttpUrl \| None | Нет | Field(default=None, max_length=255) |
| bio | StrippedStr \| None | Нет | Field(default=None, max_length=255) |

## ChangePassword

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| old_password | str | Нет | Field(..., min_length=1) |
| new_password | str | Нет | Field(..., min_length=8, max_length=128) |

## ChangeEmail

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| new_email | EmailStr | Да | — |
| password | str | Нет | Field(..., min_length=1) |

## ChangeLogin

Файл: `schemas/users.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| new_login | StrippedStr | Нет | Field(..., min_length=4, max_length=50) |
| password | str | Нет | Field(..., min_length=1) |

## WorkoutDayCreate

Файл: `schemas/workout_day.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr | Нет | Field(..., min_length=1, max_length=100) |
| day_order | int | Нет | Field(..., ge=1) |

## WorkoutDayUpdate

Файл: `schemas/workout_day.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr \| None | Нет | Field(None, min_length=1, max_length=100) |
| day_order | int \| None | Нет | Field(None, ge=1) |

## WorkoutDayResponse

Файл: `schemas/workout_day.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| workout_program_id | int | Да | — |
| name | str | Да | — |
| day_order | int | Да | — |
| is_archived | bool | Да | — |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## WorkoutExerciseCreate

Файл: `schemas/workout_exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| exercise_id | int | Да | — |
| exercise_order | int | Нет | Field(..., ge=1) |
| note | StrippedStr \| None | Нет | Field(None, max_length=255) |

## WorkoutExerciseUpdate

Файл: `schemas/workout_exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| exercise_order | int \| None | Нет | Field(None, ge=1) |
| note | StrippedStr \| None | Нет | Field(None, max_length=255) |

## WorkoutExerciseResponse

Файл: `schemas/workout_exercise.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| workout_day_id | int | Да | — |
| exercise_id | int | Да | — |
| exercise_order | int | Да | — |
| note | str \| None | Да | — |

## CreateWorkoutProgram

Файл: `schemas/workout_program.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr | Нет | Field(..., min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=255) |
| is_public | bool | Нет | False |

## WorkoutProgramUpdate

Файл: `schemas/workout_program.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| name | StrippedStr \| None | Нет | Field(None, min_length=1, max_length=100) |
| description | StrippedStr \| None | Нет | Field(None, max_length=255) |
| is_public | bool \| None | Нет | None |

## WorkoutProgramResponse

Файл: `schemas/workout_program.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| name | str | Да | — |
| description | str \| None | Да | — |
| is_public | bool | Да | — |
| is_archived | bool | Да | — |
| created_at | datetime | Да | — |
| updated_at | datetime | Да | — |

## WorkoutSessionCreate

Файл: `schemas/workout_session.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| workout_day_id | int \| None | Нет | None |
| notes | StrippedStr \| None | Нет | Field(None, max_length=1000) |

## WorkoutSessionUpdate

Файл: `schemas/workout_session.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| finished_at | datetime \| None | Нет | None |
| notes | StrippedStr \| None | Нет | Field(None, max_length=1000) |

## WorkoutSessionResponse

Файл: `schemas/workout_session.py`

| Поле | Тип | Обязательное по синтаксису | Default |
|---|---|---|---|
| id | int | Да | — |
| user_id | int | Да | — |
| workout_day_id | int \| None | Да | — |
| started_at | datetime | Да | — |
| finished_at | datetime \| None | Да | — |
| notes | StrippedStr \| None | Нет | Field(None, max_length=1000) |

# 4. DATABASE MODELS

## Settings

Файл: `core/config.py`

| Поле | Определение |
|---|---|
| DATABASE_URL | str |
| SECRET_KEY | str |
| ALGORITHM | str |
| ACCESS_TOKEN_EXPIRE_MINUTES | int |
| REFRESH_TOKEN_EXPIRE_DAYS | int |
| YOOKASSA_SHOP_ID | str |
| YOOKASSA_SECRET_KEY | str |
| YOOKASSA_RETURN_URL | str |
| RESEND_API_KEY | str |
| EMAIL_FROM | str |
| FRONTEND_URL | str |
| CORS_ORIGINS | str |

## Base

Файл: `core/database.py`

| Поле | Определение |
|---|---|
| — | — |

## Achievement

Файл: `models/achievement.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| name | Mapped[str] |
| description | Mapped[str \| None] |
| code | Mapped[str] |
| icon_url | Mapped[str \| None] |
| is_active | Mapped[bool] |
| created_at | Mapped[datetime] |
| user_achievements | Mapped[list['UserAchievement']] |

## BodyMeasurement

Файл: `models/body_measurement.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| chest | Mapped[float \| None] |
| waist | Mapped[float \| None] |
| hips | Mapped[float \| None] |
| biceps | Mapped[float \| None] |
| thigh | Mapped[float \| None] |
| forearm | Mapped[float \| None] |
| calf | Mapped[float \| None] |
| recorded_at | Mapped[datetime] |
| user | Mapped['User'] |

## BodyWeight

Файл: `models/body_weight.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| weight | Mapped[float] |
| recorded_at | Mapped[datetime] |
| user | Mapped['User'] |

## CalendarAvailability

Файл: `models/calendar_availability.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| date | Mapped[date] |
| is_available | Mapped[bool] |
| note | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| user | Mapped['User'] |

## EmailVerificationToken

Файл: `models/email_verification_token.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| token | Mapped[str] |
| expires_at | Mapped[datetime] |
| used | Mapped[bool] |
| created_at | Mapped[datetime] |
| user | Mapped['User'] |

## MuscleGroup

Файл: `models/exercise.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| name | Mapped[str] |
| exercises | Mapped[list['Exercise']] |

## Equipment

Файл: `models/exercise.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| name | Mapped[str] |
| exercises | Mapped[list['Exercise']] |

## Exercise

Файл: `models/exercise.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| name | Mapped[str] |
| description | Mapped[str \| None] |
| muscle_group_id | Mapped[int \| None] |
| equipment_id | Mapped[int \| None] |
| is_archived | Mapped[bool] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| muscle_group | Mapped['MuscleGroup \| None'] |
| equipment | Mapped['Equipment \| None'] |
| workout_exercises | Mapped[list['WorkoutExercise']] |

## ExerciseLog

Файл: `models/exercise_log.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| workout_session_id | Mapped[int] |
| exercise_id | Mapped[int] |
| exercise_order | Mapped[int] |
| notes | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| workout_session | Mapped['WorkoutSession'] |
| exercise | Mapped['Exercise'] |
| set_logs | Mapped[list['SetLog']] |

## Friendship

Файл: `models/friendship.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| requester_id | Mapped[int] |
| addressee_id | Mapped[int] |
| status | Mapped[str] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| requester | Mapped['User'] |
| addressee | Mapped['User'] |

## PasswordResetToken

Файл: `models/password_reset_token.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| reset_token | Mapped[str] |
| expires_at | Mapped[datetime] |
| used | Mapped[bool] |
| created_at | Mapped[datetime] |
| user | Mapped['User'] |

## Payment

Файл: `models/payment.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| payment_id | Mapped[str] |
| amount | Mapped[Decimal] |
| currency | Mapped[str] |
| status | Mapped[str] |
| description | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| paid_at | Mapped[datetime \| None] |
| user | Mapped['User'] |

## ProgressPhoto

Файл: `models/progress_photo.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| image_url | Mapped[str] |
| notes | Mapped[str \| None] |
| recorded_at | Mapped[datetime] |
| user | Mapped['User'] |

## RefreshToken

Файл: `models/refresh_token.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| jti | Mapped[str] |
| revoked | Mapped[bool] |
| expires_at | Mapped[datetime] |
| created_at | Mapped[datetime] |
| user | Mapped['User'] |

## Reminder

Файл: `models/reminder.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| user_supplement_id | Mapped[int] |
| day_of_week | Mapped[int] |
| time_of_day | Mapped[time] |
| is_active | Mapped[bool] |
| created_at | Mapped[datetime] |
| user_supplement | Mapped['UserSupplement \| None'] |
| user | Mapped['User'] |

## SetLog

Файл: `models/set_log.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| exercise_log_id | Mapped[int] |
| set_number | Mapped[int] |
| actual_reps | Mapped[int] |
| actual_weight | Mapped[float] |
| rir | Mapped[int \| None] |
| completed | Mapped[bool] |
| exercise_log | Mapped['ExerciseLog'] |

## SleepEntry

Файл: `models/sleep.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| sleep_date | Mapped[date] |
| bedtime | Mapped[time] |
| wake_time | Mapped[time] |
| duration_minutes | Mapped[int] |
| note | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| user | Mapped['User'] |

## StudyState

Файл: `models/study_state.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| subject | Mapped[str] |
| duration_minutes | Mapped[int \| None] |
| concentration | Mapped[int] |
| energy | Mapped[int \| None] |
| fatigue | Mapped[int \| None] |
| motivation | Mapped[int \| None] |
| notes | Mapped[str \| None] |
| recorded_at | Mapped[datetime] |
| user | Mapped['User'] |

## StudyTestResult

Файл: `models/study_test_result.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| exam_type | Mapped[str] |
| subject | Mapped[str] |
| score | Mapped[int] |
| max_score | Mapped[int] |
| duration_minutes | Mapped[int \| None] |
| notes | Mapped[str \| None] |
| tested_at | Mapped[datetime] |

## SupplementIntake

Файл: `models/supplement_intake.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| user_supplement_id | Mapped[int] |
| scheduled_at | Mapped[datetime \| None] |
| taken_at | Mapped[datetime \| None] |
| status | Mapped[str] |
| notes | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| user_supplement | Mapped['UserSupplement'] |
| user | Mapped['User'] |

## Supplement

Файл: `models/supplements.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| name | Mapped[str] |
| description | Mapped[str \| None] |
| category | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |

## UserAchievement

Файл: `models/user_achievement.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| achievement_id | Mapped[int] |
| earned_at | Mapped[datetime] |
| user | Mapped['User'] |
| achievement | Mapped['Achievement'] |

## UserSupplement

Файл: `models/user_supplements.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| supplement_id | Mapped[int] |
| dosage | Mapped[str \| None] |
| frequency | Mapped[str \| None] |
| started_at | Mapped[datetime] |
| notes | Mapped[str \| None] |
| is_active | Mapped[bool] |
| user | Mapped['User'] |
| supplement | Mapped['Supplement'] |
| intakes | Mapped[list['SupplementIntake']] |

## User

Файл: `models/users.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| login | Mapped[str] |
| email | Mapped[str] |
| hashed_password | Mapped[str] |
| role | Mapped[str] |
| display_name | Mapped[str \| None] |
| avatar_url | Mapped[str \| None] |
| bio | Mapped[str \| None] |
| is_active | Mapped[bool] |
| is_verified | Mapped[bool] |
| last_login | Mapped[datetime \| None] |
| premium_until | Mapped[datetime \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| workout_programs | Mapped[list['WorkoutProgram']] |
| workout_sessions | Mapped[list['WorkoutSession']] |
| body_weights | Mapped[list['BodyWeight']] |
| achievements | Mapped[list['UserAchievement']] |
| supplements | Mapped[list['UserSupplement']] |
| body_measurements | Mapped[list['BodyMeasurement']] |
| progress_photos | Mapped[list['ProgressPhoto']] |
| email_verification_tokens | Mapped[list['EmailVerificationToken']] |
| payments | Mapped[list['Payment']] |
| calendar_availability | Mapped[list['CalendarAvailability']] |
| study_states | Mapped[list['StudyState']] |
| password_reset_tokens | Mapped[list['PasswordResetToken']] |
| refresh_tokens | Mapped[list['RefreshToken']] |
| reminders | Mapped[list['Reminder']] |
| sleep_records | Mapped[list['SleepEntry']] |
| study_test_results | Mapped[list['StudyTestResult']] |
| supplement_intakes | Mapped[list['SupplementIntake']] |

## WorkoutDay

Файл: `models/workout_day.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| workout_program_id | Mapped[int] |
| name | Mapped[str] |
| day_order | Mapped[int] |
| is_archived | Mapped[bool] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| program | Mapped['WorkoutProgram'] |
| exercises | Mapped[list['WorkoutExercise']] |
| workout_sessions | Mapped[list['WorkoutSession']] |

## WorkoutExercise

Файл: `models/workout_exercise.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| workout_day_id | Mapped[int] |
| exercise_id | Mapped[int] |
| exercise_order | Mapped[int] |
| note | Mapped[str \| None] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| workout_day | Mapped['WorkoutDay'] |
| exercise | Mapped['Exercise'] |

## WorkoutProgram

Файл: `models/workout_program.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| name | Mapped[str] |
| description | Mapped[str \| None] |
| is_public | Mapped[bool] |
| is_archived | Mapped[bool] |
| created_at | Mapped[datetime] |
| updated_at | Mapped[datetime] |
| user | Mapped['User'] |
| days | Mapped[list['WorkoutDay']] |

## WorkoutSession

Файл: `models/workout_session.py`

| Поле | Определение |
|---|---|
| id | Mapped[int] |
| user_id | Mapped[int] |
| workout_day_id | Mapped[int \| None] |
| started_at | Mapped[datetime] |
| finished_at | Mapped[datetime \| None] |
| notes | Mapped[str \| None] |
| user | Mapped['User'] |
| workout_day | Mapped['WorkoutDay \| None'] |
| exercise_logs | Mapped[list['ExerciseLog']] |

# 5. SERVICES

- Class `AchievementService` — `services/achievement.py`
- Class `BodyMeasurementService` — `services/body_measurement.py`
- Class `BodyWeightService` — `services/body_weight.py`
- Class `CalendarAvailabilityService` — `services/calendar_availability.py`
- Class `EmailService` — `services/email.py`
- Class `EmailVerificationService` — `services/email_verification.py`
- Class `ExerciseService` — `services/exercise.py`
- Class `ExerciseLogService` — `services/exercise_log.py`
- Class `FriendshipService` — `services/friendship.py`
- Class `PaymentService` — `services/payment.py`
- Class `ProgressPhotoService` — `services/progress_photo.py`
- Class `ReminderService` — `services/reminder.py`
- Class `SetLogService` — `services/set_log.py`
- Class `SleepAnalyticsService` — `services/sleep_analytics_service.py`
- Class `SleepNotFoundError` — `services/sleep_service.py`
- Class `SleepAlreadyExistsError` — `services/sleep_service.py`
- Class `InvalidSleepDurationError` — `services/sleep_service.py`
- Class `SleepService` — `services/sleep_service.py`
- Class `StudyStateService` — `services/study_state.py`
- Class `StudyTestResultService` — `services/study_test_result.py`
- Class `SupplementIntakeService` — `services/supplement_intake.py`
- Class `SupplementService` — `services/supplement_service.py`
- Class `UserAchievementService` — `services/user_achievement.py`
- Class `UserSupplementService` — `services/user_supplements.py`
- Class `WorkoutDayService` — `services/workout_day.py`
- Class `WorkoutExerciseService` — `services/workout_exercise.py`
- Class `ProgramService` — `services/workout_program.py`
- Class `WorkoutSessionService` — `services/workout_session.py`
- Function `__init__` — `services/achievement.py`:16
- Function `create_achievement` — `services/achievement.py`:19
- Function `get_by_id` — `services/achievement.py`:38
- Function `get_by_code` — `services/achievement.py`:44
- Function `get_all` — `services/achievement.py`:50
- Function `update_achievement` — `services/achievement.py`:53
- Function `deactivate_achievement` — `services/achievement.py`:76
- Function `login` — `services/auth.py`:18
- Function `refresh_token` — `services/auth.py`:50
- Function `logout` — `services/auth.py`:115
- Function `logout_all` — `services/auth.py`:133
- Function `__init__` — `services/body_measurement.py`:22
- Function `create_measurement` — `services/body_measurement.py`:25
- Function `get_by_id` — `services/body_measurement.py`:45
- Function `get_my_measurements` — `services/body_measurement.py`:60
- Function `update_measurement` — `services/body_measurement.py`:69
- Function `delete_measurement` — `services/body_measurement.py`:87
- Function `__init__` — `services/body_weight.py`:12
- Function `create_weight` — `services/body_weight.py`:15
- Function `get_by_id` — `services/body_weight.py`:31
- Function `get_my_weights` — `services/body_weight.py`:46
- Function `update_weight` — `services/body_weight.py`:61
- Function `delete_weight` — `services/body_weight.py`:79
- Function `__init__` — `services/calendar_availability.py`:23
- Function `_check_friendship` — `services/calendar_availability.py`:27
- Function `create_or_update` — `services/calendar_availability.py`:42
- Function `update` — `services/calendar_availability.py`:83
- Function `delete` — `services/calendar_availability.py`:116
- Function `get_my_calendar` — `services/calendar_availability.py`:141
- Function `get_friend_calendar` — `services/calendar_availability.py`:156
- Function `send_email` — `services/email.py`:10
- Function `request_verification_token` — `services/email_service.py`:12
- Function `verify_email` — `services/email_service.py`:37
- Function `__init__` — `services/email_verification.py`:27
- Function `create_verification_token` — `services/email_verification.py`:31
- Function `send_verification_email` — `services/email_verification.py`:62
- Function `verify_email` — `services/email_verification.py`:107
- Function `__init__` — `services/exercise.py`:18
- Function `create_exercise` — `services/exercise.py`:26
- Function `get_by_id` — `services/exercise.py`:83
- Function `get_all` — `services/exercise.py`:103
- Function `update_exercise` — `services/exercise.py`:120
- Function `delete_exercise` — `services/exercise.py`:194
- Function `archive_exercise` — `services/exercise.py`:219
- Function `unarchive_exercise` — `services/exercise.py`:244
- Function `get_active` — `services/exercise.py`:269
- Function `get_archived` — `services/exercise.py`:286
- Function `get_by_muscle_group` — `services/exercise.py`:303
- Function `get_by_equipment` — `services/exercise.py`:332
- Function `get_by_muscle_group_and_equipment` — `services/exercise.py`:361
- Function `search_by_name` — `services/exercise.py`:402
- Function `__init__` — `services/exercise_log.py`:29
- Function `create_exercise_log` — `services/exercise_log.py`:34
- Function `get_by_id` — `services/exercise_log.py`:108
- Function `get_by_session` — `services/exercise_log.py`:135
- Function `update_exercise_log` — `services/exercise_log.py`:160
- Function `delete_exercise_log` — `services/exercise_log.py`:220
- Function `__init__` — `services/friendship.py`:23
- Function `_get_user_friendship` — `services/friendship.py`:30
- Function `send_request` — `services/friendship.py`:60
- Function `accept_request` — `services/friendship.py`:106
- Function `reject_request` — `services/friendship.py`:138
- Function `delete_friend` — `services/friendship.py`:168
- Function `get_by_id` — `services/friendship.py`:195
- Function `get_friends` — `services/friendship.py`:212
- Function `get_incoming_requests` — `services/friendship.py`:231
- Function `get_outgoing_requests` — `services/friendship.py`:250
- Function `request_password_reset` — `services/password_reset_service.py`:23
- Function `reset_password` — `services/password_reset_service.py`:103
- Function `__init__` — `services/payment.py`:20
- Function `create_payment` — `services/payment.py`:26
- Function `__init__` — `services/progress_photo.py`:12
- Function `create_photo` — `services/progress_photo.py`:15
- Function `get_by_id` — `services/progress_photo.py`:32
- Function `get_my_photos` — `services/progress_photo.py`:47
- Function `update_photo` — `services/progress_photo.py`:56
- Function `delete_photo` — `services/progress_photo.py`:74
- Function `__init__` — `services/reminder.py`:27
- Function `create_reminder` — `services/reminder.py`:31
- Function `get_by_id` — `services/reminder.py`:83
- Function `get_my_reminders` — `services/reminder.py`:107
- Function `get_by_user_supplement` — `services/reminder.py`:122
- Function `update_reminder` — `services/reminder.py`:155
- Function `activate_reminder` — `services/reminder.py`:189
- Function `deactivate_reminder` — `services/reminder.py`:205
- Function `delete_reminder` — `services/reminder.py`:221
- Function `get_active_reminders` — `services/reminder.py`:241
- Function `__init__` — `services/set_log.py`:28
- Function `_get_owned_exercise_log` — `services/set_log.py`:33
- Function `create_set` — `services/set_log.py`:65
- Function `get_by_id` — `services/set_log.py`:109
- Function `get_by_exercise_log` — `services/set_log.py`:134
- Function `update_set` — `services/set_log.py`:152
- Function `delete_set` — `services/set_log.py`:209
- Function `__init__` — `services/sleep_analytics_service.py`:15
- Function `_correlation` — `services/sleep_analytics_service.py`:19
- Function `get_analytics` — `services/sleep_analytics_service.py`:47
- Function `__init__` — `services/sleep_service.py`:24
- Function `calculate_duration` — `services/sleep_service.py`:29
- Function `create` — `services/sleep_service.py`:57
- Function `get_one` — `services/sleep_service.py`:99
- Function `list_entries` — `services/sleep_service.py`:115
- Function `update` — `services/sleep_service.py`:142
- Function `delete` — `services/sleep_service.py`:182
- Function `__init__` — `services/study_state.py`:12
- Function `create` — `services/study_state.py`:15
- Function `get_by_id` — `services/study_state.py`:43
- Function `get_my_states` — `services/study_state.py`:63
- Function `delete` — `services/study_state.py`:78
- Function `__init__` — `services/study_test_result.py`:21
- Function `create` — `services/study_test_result.py`:24
- Function `get_by_id` — `services/study_test_result.py`:54
- Function `get_my_results` — `services/study_test_result.py`:74
- Function `delete` — `services/study_test_result.py`:89
- Function `__init__` — `services/supplement_intake.py`:37
- Function `_get_owned_user_supplement` — `services/supplement_intake.py`:43
- Function `create_intake` — `services/supplement_intake.py`:69
- Function `get_by_id` — `services/supplement_intake.py`:106
- Function `get_my_intakes` — `services/supplement_intake.py`:130
- Function `get_by_user_supplement` — `services/supplement_intake.py`:145
- Function `get_by_status` — `services/supplement_intake.py`:167
- Function `update_intake` — `services/supplement_intake.py`:189
- Function `delete_intake` — `services/supplement_intake.py`:232
- Function `get_my_intakes_by_date_range` — `services/supplement_intake.py`:252
- Function `__init__` — `services/supplement_service.py`:16
- Function `create_supplement` — `services/supplement_service.py`:23
- Function `get_by_id` — `services/supplement_service.py`:57
- Function `get_all` — `services/supplement_service.py`:79
- Function `update_supplement` — `services/supplement_service.py`:96
- Function `delete_supplement` — `services/supplement_service.py`:144
- Function `__init__` — `services/user_achievement.py`:18
- Function `award_achievement` — `services/user_achievement.py`:22
- Function `get_by_id` — `services/user_achievement.py`:48
- Function `get_my_achievements` — `services/user_achievement.py`:60
- Function `get_users_by_achievement` — `services/user_achievement.py`:65
- Function `__init__` — `services/user_supplements.py`:24
- Function `create_user_supplement` — `services/user_supplements.py`:32
- Function `get_by_id` — `services/user_supplements.py`:82
- Function `get_my_supplements` — `services/user_supplements.py`:110
- Function `update_user_supplement` — `services/user_supplements.py`:129
- Function `delete_user_supplement` — `services/user_supplements.py`:167
- Function `create_user` — `services/users.py`:13
- Function `get_user_by_id` — `services/users.py`:34
- Function `update_profile` — `services/users.py`:41
- Function `change_password` — `services/users.py`:49
- Function `change_email` — `services/users.py`:61
- Function `change_login` — `services/users.py`:76
- Function `delete_account` — `services/users.py`:91
- Function `__init__` — `services/workout_day.py`:24
- Function `_check_program_access` — `services/workout_day.py`:29
- Function `create_day` — `services/workout_day.py`:49
- Function `get_day_by_id` — `services/workout_day.py`:109
- Function `get_days_by_program` — `services/workout_day.py`:134
- Function `get_archived_days` — `services/workout_day.py`:153
- Function `get_active_days` — `services/workout_day.py`:172
- Function `search_days` — `services/workout_day.py`:191
- Function `update_day` — `services/workout_day.py`:206
- Function `delete_day` — `services/workout_day.py`:284
- Function `archive_day` — `services/workout_day.py`:308
- Function `unarchive_day` — `services/workout_day.py`:339
- Function `__init__` — `services/workout_exercise.py`:28
- Function `_check_day_access` — `services/workout_exercise.py`:38
- Function `create_workout_exercise` — `services/workout_exercise.py`:68
- Function `get_by_id` — `services/workout_exercise.py`:147
- Function `get_by_day` — `services/workout_exercise.py`:178
- Function `update_workout_exercise` — `services/workout_exercise.py`:200
- Function `delete_workout_exercise` — `services/workout_exercise.py`:303
- Function `__init__` — `services/workout_program.py`:18
- Function `create_program` — `services/workout_program.py`:22
- Function `update_program` — `services/workout_program.py`:62
- Function `get_program_by_id` — `services/workout_program.py`:111
- Function `get_my_program` — `services/workout_program.py`:124
- Function `get_my_programs` — `services/workout_program.py`:138
- Function `get_public_programs` — `services/workout_program.py`:154
- Function `get_accessible_program` — `services/workout_program.py`:166
- Function `search_programs` — `services/workout_program.py`:180
- Function `get_archived_by_user` — `services/workout_program.py`:193
- Function `get_active_by_user` — `services/workout_program.py`:204
- Function `archive_program` — `services/workout_program.py`:217
- Function `unarchive_program` — `services/workout_program.py`:240
- Function `delete_program` — `services/workout_program.py`:262
- Function `make_public` — `services/workout_program.py`:283
- Function `make_private` — `services/workout_program.py`:303
- Function `__init__` — `services/workout_session.py`:19
- Function `create_session` — `services/workout_session.py`:26
- Function `get_by_id` — `services/workout_session.py`:61
- Function `get_my_sessions` — `services/workout_session.py`:87
- Function `get_by_day` — `services/workout_session.py`:106
- Function `get_active_session` — `services/workout_session.py`:123
- Function `update_session` — `services/workout_session.py`:138
- Function `finish_session` — `services/workout_session.py`:175
- Function `delete_session` — `services/workout_session.py`:206

# 6. REPOSITORIES

- Class `AchievementRepository` — `repository/achievement.py`
- Class `BodyMeasurementRepository` — `repository/body_measurement.py`
- Class `BodyWeightRepository` — `repository/body_weight.py`
- Class `CalendarAvailabilityRepository` — `repository/calendar_availability.py`
- Class `RepositoryEmailVerification` — `repository/email_verification.py`
- Class `EquipmentRepository` — `repository/equipment.py`
- Class `ExerciseRepository` — `repository/exercise.py`
- Class `ExerciseLogRepository` — `repository/exercise_log.py`
- Class `FriendshipRepository` — `repository/friendship.py`
- Class `MuscleGroupRepository` — `repository/muscle_group.py`
- Class `PaymentRepository` — `repository/payment.py`
- Class `ProgressPhotoRepository` — `repository/progress_photo.py`
- Class `ReminderRepository` — `repository/reminder.py`
- Class `SetLogRepository` — `repository/set_log.py`
- Class `SleepAnalyticsRepository` — `repository/sleep_analytics_repository.py`
- Class `SleepRepository` — `repository/sleep_repository.py`
- Class `StudyStateRepository` — `repository/study_state.py`
- Class `StudyTestResultRepository` — `repository/study_test_result.py`
- Class `SupplementIntakeRepository` — `repository/supplement_intake.py`
- Class `SupplementRepository` — `repository/supplement_repository.py`
- Class `UserAchievementRepository` — `repository/user_achievement.py`
- Class `UserSupplementRepository` — `repository/user_supplements.py`
- Class `WorkoutDayRepository` — `repository/workout_day.py`
- Class `WorkoutExerciseRepository` — `repository/workout_exercise.py`
- Class `WorkoutProgramRepository` — `repository/workout_program.py`
- Class `WorkoutSessionRepository` — `repository/workout_session.py`
- Function `__init__` — `repository/achievement.py`:8
- Function `get_by_id` — `repository/achievement.py`:11
- Function `get_by_code` — `repository/achievement.py`:16
- Function `get_by_name` — `repository/achievement.py`:21
- Function `get_all` — `repository/achievement.py`:26
- Function `get_all_active` — `repository/achievement.py`:31
- Function `create` — `repository/achievement.py`:41
- Function `update` — `repository/achievement.py`:45
- Function `exists_by_code` — `repository/achievement.py`:48
- Function `exists_by_name` — `repository/achievement.py`:53
- Function `__init__` — `repository/body_measurement.py`:8
- Function `get_by_id` — `repository/body_measurement.py`:11
- Function `get_by_user` — `repository/body_measurement.py`:16
- Function `create` — `repository/body_measurement.py`:33
- Function `update` — `repository/body_measurement.py`:37
- Function `delete` — `repository/body_measurement.py`:40
- Function `__init__` — `repository/body_weight.py`:8
- Function `get_by_id` — `repository/body_weight.py`:11
- Function `get_by_user` — `repository/body_weight.py`:16
- Function `count_by_user` — `repository/body_weight.py`:33
- Function `create` — `repository/body_weight.py`:44
- Function `update` — `repository/body_weight.py`:48
- Function `delete` — `repository/body_weight.py`:51
- Function `create` — `repository/calendar_availability.py`:9
- Function `get_by_id` — `repository/calendar_availability.py`:17
- Function `get_by_user_and_date` — `repository/calendar_availability.py`:29
- Function `get_user_calendar` — `repository/calendar_availability.py`:43
- Function `update` — `repository/calendar_availability.py`:62
- Function `delete` — `repository/calendar_availability.py`:68
- Function `create` — `repository/email_verification.py`:9
- Function `get_by_token` — `repository/email_verification.py`:19
- Function `get_by_user` — `repository/email_verification.py`:35
- Function `get_active_by_user` — `repository/email_verification.py`:51
- Function `update` — `repository/email_verification.py`:68
- Function `delete` — `repository/email_verification.py`:75
- Function `delete_active_by_user` — `repository/email_verification.py`:83
- Function `get_by_id` — `repository/equipment.py`:8
- Function `get_by_name` — `repository/equipment.py`:13
- Function `get_by_id` — `repository/exercise.py`:9
- Function `get_by_name` — `repository/exercise.py`:21
- Function `get_all` — `repository/exercise.py`:33
- Function `get_archived` — `repository/exercise.py`:49
- Function `get_active` — `repository/exercise.py`:65
- Function `get_by_muscle_group` — `repository/exercise.py`:81
- Function `get_by_equipment` — `repository/exercise.py`:101
- Function `get_by_muscle_group_and_equipment` — `repository/exercise.py`:121
- Function `search_by_name` — `repository/exercise.py`:143
- Function `exists_by_name` — `repository/exercise.py`:163
- Function `create` — `repository/exercise.py`:175
- Function `update` — `repository/exercise.py`:183
- Function `delete` — `repository/exercise.py`:189
- Function `archive` — `repository/exercise.py`:196
- Function `unarchive` — `repository/exercise.py`:203
- Function `get_by_id` — `repository/exercise_log.py`:8
- Function `get_by_session` — `repository/exercise_log.py`:21
- Function `get_by_session_and_exercise` — `repository/exercise_log.py`:38
- Function `get_by_order_and_session` — `repository/exercise_log.py`:53
- Function `create` — `repository/exercise_log.py`:68
- Function `update` — `repository/exercise_log.py`:77
- Function `delete` — `repository/exercise_log.py`:84
- Function `create` — `repository/friendship.py`:9
- Function `delete` — `repository/friendship.py`:13
- Function `update` — `repository/friendship.py`:16
- Function `get_by_id` — `repository/friendship.py`:19
- Function `get_between_users` — `repository/friendship.py`:26
- Function `get_friends_by_user` — `repository/friendship.py`:47
- Function `get_incoming_requests` — `repository/friendship.py`:70
- Function `get_outgoing_requests` — `repository/friendship.py`:90
- Function `get_by_id` — `repository/muscle_group.py`:8
- Function `get_by_name` — `repository/muscle_group.py`:13
- Function `create_reset_token` — `repository/password_reset_tokens.py`:8
- Function `get_by_token` — `repository/password_reset_tokens.py`:16
- Function `delete_user_tokens` — `repository/password_reset_tokens.py`:24
- Function `mark_used` — `repository/password_reset_tokens.py`:32
- Function `delete_expired_tokens` — `repository/password_reset_tokens.py`:38
- Function `create` — `repository/payment.py`:9
- Function `get_by_id` — `repository/payment.py`:13
- Function `get_by_payment_id` — `repository/payment.py`:18
- Function `update` — `repository/payment.py`:27
- Function `__init__` — `repository/progress_photo.py`:8
- Function `get_by_id` — `repository/progress_photo.py`:11
- Function `get_by_user` — `repository/progress_photo.py`:16
- Function `create` — `repository/progress_photo.py`:33
- Function `update` — `repository/progress_photo.py`:37
- Function `delete` — `repository/progress_photo.py`:40
- Function `create_refresh_token` — `repository/refresh_tokens.py`:7
- Function `get_by_jti` — `repository/refresh_tokens.py`:23
- Function `revoke` — `repository/refresh_tokens.py`:29
- Function `revoke_all_for_user` — `repository/refresh_tokens.py`:41
- Function `delete_by_jti` — `repository/refresh_tokens.py`:53
- Function `delete_expired_tokens` — `repository/refresh_tokens.py`:60
- Function `create` — `repository/reminder.py`:9
- Function `update` — `repository/reminder.py`:19
- Function `delete` — `repository/reminder.py`:26
- Function `get_by_id` — `repository/reminder.py`:34
- Function `get_by_user` — `repository/reminder.py`:47
- Function `get_by_user_supplement` — `repository/reminder.py`:67
- Function `get_active_by_user` — `repository/reminder.py`:88
- Function `get_active_by_user_supplement` — `repository/reminder.py`:105
- Function `exists_duplicate` — `repository/reminder.py`:123
- Function `get_by_id` — `repository/set_log.py`:9
- Function `get_by_exercise_log` — `repository/set_log.py`:22
- Function `get_by_number` — `repository/set_log.py`:39
- Function `create` — `repository/set_log.py`:54
- Function `update` — `repository/set_log.py`:63
- Function `delete` — `repository/set_log.py`:70
- Function `__init__` — `repository/sleep_analytics_repository.py`:12
- Function `get_sleep_entries` — `repository/sleep_analytics_repository.py`:15
- Function `get_study_data` — `repository/sleep_analytics_repository.py`:27
- Function `get_test_data` — `repository/sleep_analytics_repository.py`:46
- Function `create` — `repository/sleep_repository.py`:11
- Function `update` — `repository/sleep_repository.py`:15
- Function `delete` — `repository/sleep_repository.py`:18
- Function `get_by_id_for_user` — `repository/sleep_repository.py`:21
- Function `get_by_date_for_user` — `repository/sleep_repository.py`:34
- Function `list_for_user` — `repository/sleep_repository.py`:47
- Function `count_for_user` — `repository/sleep_repository.py`:74
- Function `list_for_research` — `repository/sleep_repository.py`:96
- Function `create` — `repository/study_state.py`:9
- Function `get_by_id` — `repository/study_state.py`:18
- Function `get_by_user` — `repository/study_state.py`:29
- Function `delete` — `repository/study_state.py`:46
- Function `create` — `repository/study_test_result.py`:9
- Function `get_by_id` — `repository/study_test_result.py`:18
- Function `get_by_user` — `repository/study_test_result.py`:29
- Function `delete` — `repository/study_test_result.py`:46
- Function `create` — `repository/supplement_intake.py`:11
- Function `update` — `repository/supplement_intake.py`:19
- Function `delete` — `repository/supplement_intake.py`:25
- Function `get_by_id` — `repository/supplement_intake.py`:32
- Function `get_by_user` — `repository/supplement_intake.py`:43
- Function `get_by_user_supplement` — `repository/supplement_intake.py`:60
- Function `get_by_status` — `repository/supplement_intake.py`:80
- Function `get_by_date_range` — `repository/supplement_intake.py`:101
- Function `create` — `repository/supplement_repository.py`:9
- Function `update` — `repository/supplement_repository.py`:17
- Function `delete` — `repository/supplement_repository.py`:23
- Function `get_by_id` — `repository/supplement_repository.py`:30
- Function `get_by_name` — `repository/supplement_repository.py`:41
- Function `exists_by_name` — `repository/supplement_repository.py`:52
- Function `get_all` — `repository/supplement_repository.py`:63
- Function `__init__` — `repository/user_achievement.py`:8
- Function `get_by_id` — `repository/user_achievement.py`:11
- Function `get_by_user_and_achievement` — `repository/user_achievement.py`:18
- Function `get_by_user` — `repository/user_achievement.py`:28
- Function `get_by_achievement` — `repository/user_achievement.py`:41
- Function `create` — `repository/user_achievement.py`:54
- Function `delete` — `repository/user_achievement.py`:60
- Function `exists` — `repository/user_achievement.py`:65
- Function `create` — `repository/user_supplements.py`:9
- Function `update` — `repository/user_supplements.py`:17
- Function `delete` — `repository/user_supplements.py`:23
- Function `get_by_id` — `repository/user_supplements.py`:30
- Function `get_by_user_and_supplement` — `repository/user_supplements.py`:41
- Function `get_by_user` — `repository/user_supplements.py`:54
- Function `create_user` — `repository/users.py`:9
- Function `get_user_by_identifier` — `repository/users.py`:20
- Function `get_user_by_id` — `repository/users.py`:26
- Function `update_user` — `repository/users.py`:32
- Function `update_password` — `repository/users.py`:40
- Function `update_email` — `repository/users.py`:45
- Function `update_login` — `repository/users.py`:50
- Function `update_last_login` — `repository/users.py`:55
- Function `delete_user` — `repository/users.py`:60
- Function `get_all_users` — `repository/users.py`:65
- Function `search_users` — `repository/users.py`:71
- Function `get_users_by_ids` — `repository/users.py`:83
- Function `exists_by_email` — `repository/users.py`:89
- Function `exists_by_login` — `repository/users.py`:95
- Function `get_by_id` — `repository/workout_day.py`:9
- Function `get_active_by_program` — `repository/workout_day.py`:14
- Function `get_archived_by_program` — `repository/workout_day.py`:26
- Function `get_by_order_and_program` — `repository/workout_day.py`:38
- Function `get_by_name_and_program` — `repository/workout_day.py`:48
- Function `search_by_name` — `repository/workout_day.py`:58
- Function `create` — `repository/workout_day.py`:77
- Function `update` — `repository/workout_day.py`:81
- Function `delete` — `repository/workout_day.py`:92
- Function `archive` — `repository/workout_day.py`:95
- Function `unarchive` — `repository/workout_day.py`:99
- Function `get_by_id` — `repository/workout_exercise.py`:9
- Function `get_by_day` — `repository/workout_exercise.py`:20
- Function `get_by_order_and_day` — `repository/workout_exercise.py`:36
- Function `get_by_exercise_and_day` — `repository/workout_exercise.py`:50
- Function `create` — `repository/workout_exercise.py`:64
- Function `update` — `repository/workout_exercise.py`:72
- Function `delete` — `repository/workout_exercise.py`:78
- Function `__init__` — `repository/workout_program.py`:8
- Function `get_by_id` — `repository/workout_program.py`:11
- Function `get_public` — `repository/workout_program.py`:16
- Function `search_by_name` — `repository/workout_program.py`:30
- Function `create` — `repository/workout_program.py`:48
- Function `update` — `repository/workout_program.py`:52
- Function `delete` — `repository/workout_program.py`:55
- Function `get_active_by_user` — `repository/workout_program.py`:58
- Function `get_archived_by_user` — `repository/workout_program.py`:72
- Function `get_by_user` — `repository/workout_program.py`:86
- Function `count_by_user` — `repository/workout_program.py`:104
- Function `count_public` — `repository/workout_program.py`:115
- Function `get_by_name_and_user` — `repository/workout_program.py`:127
- Function `get_by_id` — `repository/workout_session.py`:9
- Function `get_by_user` — `repository/workout_session.py`:21
- Function `get_by_day` — `repository/workout_session.py`:41
- Function `get_active_by_user` — `repository/workout_session.py`:59
- Function `create` — `repository/workout_session.py`:76
- Function `update` — `repository/workout_session.py`:84
- Function `delete` — `repository/workout_session.py`:93

# 7. ОБЯЗАТЕЛЬНЫЕ ВОПРОСЫ BACKEND-РАЗРАБОТЧИКУ

1. Какой Base URL API в development и production?
2. Какой общий API prefix: /api, /api/v1 или другой?
3. Какой итоговый URL каждого endpoint с учётом include_router?
4. Какие точные JSON body принимает каждый POST/PUT/PATCH?
5. Какие точные JSON response возвращает каждый endpoint?
6. Какие параметры передаются через path, query, headers и body?
7. Какие поля обязательные, nullable и какие имеют default?
8. Какие ограничения валидации существуют?
9. Какие enum-значения допустимы?
10. Какой формат ошибок API?
11. Какие HTTP-статусы возвращаются?
12. Как устроена авторизация: JWT, Bearer или cookies?
13. Как получить, обновить и отозвать токен?
14. Какие endpoints доступны без авторизации?
15. Какие роли и права доступа предусмотрены?
16. Какие endpoints требуют конкретные permissions?
17. Какие CORS origins разрешены?
18. Используется ли пагинация?
19. Как устроены поиск, сортировка и фильтры?
20. Как происходит загрузка и скачивание файлов?
21. Есть ли WebSocket или Server-Sent Events?
22. Есть ли экспорт данных?
23. Какие операции изменяют данные в PostgreSQL?
24. Какие поля можно редактировать?
25. Какие действия frontend должен выполнять после успешного запроса?
26. Где находится OpenAPI JSON и Swagger UI?
27. Есть ли rate limiting и ограничения запросов?

# 8. СВЯЗЬ FRONTEND И BACKEND

| Экран frontend | Endpoint | Request | Response | Авторизация |
|---|---|---|---|---|
| Заполнить | GET / | Уточнить | list[AchievementResponse] | Уточнить |
| Заполнить | GET /{achievement_id} | Уточнить | AchievementResponse | Уточнить |
| Заполнить | POST / | Уточнить | AchievementResponse | Уточнить |
| Заполнить | PATCH /{achievement_id} | Уточнить | AchievementResponse | Уточнить |
| Заполнить | DELETE /{achievement_id} | Уточнить | AchievementResponse | Уточнить |
| Заполнить | POST /login | Уточнить | Token | Уточнить |
| Заполнить | POST /refresh | Уточнить | Token | Уточнить |
| Заполнить | POST /logout | Уточнить | — | Уточнить |
| Заполнить | POST /logout-all | Уточнить | — | Уточнить |
| Заполнить | POST /measurements | Уточнить | BodyMeasurementResponse | Уточнить |
| Заполнить | GET /measurements | Уточнить | list[BodyMeasurementResponse] | Уточнить |
| Заполнить | GET /measurements/{measurement_id} | Уточнить | BodyMeasurementResponse | Уточнить |
| Заполнить | PATCH /measurements/{measurement_id} | Уточнить | BodyMeasurementResponse | Уточнить |
| Заполнить | DELETE /measurements/{measurement_id} | Уточнить | — | Уточнить |
| Заполнить | POST /weights | Уточнить | BodyWeightResponse | Уточнить |
| Заполнить | GET /weights | Уточнить | PaginatedResponse[BodyWeightResponse] | Уточнить |
| Заполнить | GET /weights/{weight_id} | Уточнить | BodyWeightResponse | Уточнить |
| Заполнить | PATCH /weights/{weight_id} | Уточнить | BodyWeightResponse | Уточнить |
| Заполнить | DELETE /weights/{weight_id} | Уточнить | — | Уточнить |
| Заполнить | POST /availability | Уточнить | CalendarAvailabilityResponse | Уточнить |
| Заполнить | PATCH /availability/{availability_id} | Уточнить | CalendarAvailabilityResponse | Уточнить |
| Заполнить | DELETE /availability/{availability_id} | Уточнить | — | Уточнить |
| Заполнить | GET /availability/me | Уточнить | list[CalendarAvailabilityResponse] | Уточнить |
| Заполнить | GET /availability/friend/{friend_id} | Уточнить | list[CalendarAvailabilityResponse] | Уточнить |
| Заполнить | POST /test-email | Уточнить | — | Уточнить |
| Заполнить | POST /send | Уточнить | EmailVerificationResponse | Уточнить |
| Заполнить | GET /verify | Уточнить | EmailVerificationResponse | Уточнить |
| Заполнить | POST  | Уточнить | ExerciseResponse | Уточнить |
| Заполнить | GET  | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /filter | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /{exercise_id} | Уточнить | ExerciseResponse | Уточнить |
| Заполнить | PATCH /{exercise_id} | Уточнить | ExerciseResponse | Уточнить |
| Заполнить | DELETE /{exercise_id} | Уточнить | — | Уточнить |
| Заполнить | PATCH /{exercise_id}/archive | Уточнить | ExerciseResponse | Уточнить |
| Заполнить | PATCH /{exercise_id}/unarchive | Уточнить | ExerciseResponse | Уточнить |
| Заполнить | GET /status/active | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /status/archived | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /muscle-group/{muscle_group_id} | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /equipment/{equipment_id} | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | GET /search/name | Уточнить | list[ExerciseResponse] | Уточнить |
| Заполнить | POST /workout-sessions/{session_id}/exercises | Уточнить | ExerciseLogResponse | Уточнить |
| Заполнить | GET /workout-sessions/{session_id}/exercises | Уточнить | list[ExerciseLogResponse] | Уточнить |
| Заполнить | GET /exercise-logs/{exercise_log_id} | Уточнить | ExerciseLogResponse | Уточнить |
| Заполнить | PATCH /exercise-logs/{exercise_log_id} | Уточнить | ExerciseLogResponse | Уточнить |
| Заполнить | DELETE /exercise-logs/{exercise_log_id} | Уточнить | — | Уточнить |
| Заполнить | POST / | Уточнить | FriendshipResponse | Уточнить |
| Заполнить | GET /{friendship_id} | Уточнить | FriendshipResponse | Уточнить |
| Заполнить | PATCH /{friendship_id}/accept | Уточнить | FriendshipResponse | Уточнить |
| Заполнить | DELETE /{friendship_id}/reject | Уточнить | — | Уточнить |
| Заполнить | DELETE /{friendship_id} | Уточнить | — | Уточнить |
| Заполнить | GET /me/friends | Уточнить | list[FriendshipResponse] | Уточнить |
| Заполнить | GET /me/requests/incoming | Уточнить | list[FriendshipResponse] | Уточнить |
| Заполнить | GET /me/requests/outgoing | Уточнить | list[FriendshipResponse] | Уточнить |
| Заполнить | POST /forgot-password | Уточнить | — | Уточнить |
| Заполнить | POST /reset-password | Уточнить | — | Уточнить |
| Заполнить | POST /premium | Уточнить | PaymentCreateResponse | Уточнить |
| Заполнить | POST /photos | Уточнить | ProgressPhotoResponse | Уточнить |
| Заполнить | GET /photos | Уточнить | list[ProgressPhotoResponse] | Уточнить |
| Заполнить | GET /photos/{photo_id} | Уточнить | ProgressPhotoResponse | Уточнить |
| Заполнить | PATCH /photos/{photo_id} | Уточнить | ProgressPhotoResponse | Уточнить |
| Заполнить | DELETE /photos/{photo_id} | Уточнить | — | Уточнить |
| Заполнить | POST /user-supplements/{user_supplement_id}/reminders | Уточнить | ReminderResponse | Уточнить |
| Заполнить | GET /user-supplements/{user_supplement_id}/reminders | Уточнить | list[ReminderResponse] | Уточнить |
| Заполнить | GET /supplement-reminders | Уточнить | list[ReminderResponse] | Уточнить |
| Заполнить | GET /supplement-reminders/active | Уточнить | list[ReminderResponse] | Уточнить |
| Заполнить | GET /supplement-reminders/{reminder_id} | Уточнить | ReminderResponse | Уточнить |
| Заполнить | PATCH /supplement-reminders/{reminder_id} | Уточнить | ReminderResponse | Уточнить |
| Заполнить | POST /supplement-reminders/{reminder_id}/activate | Уточнить | ReminderResponse | Уточнить |
| Заполнить | POST /supplement-reminders/{reminder_id}/deactivate | Уточнить | ReminderResponse | Уточнить |
| Заполнить | DELETE /supplement-reminders/{reminder_id} | Уточнить | — | Уточнить |
| Заполнить | GET /sleep | Уточнить | SleepAnalyticsRead | Уточнить |
| Заполнить | POST /exercise-logs/{exercise_log_id}/sets | Уточнить | SetLogResponse | Уточнить |
| Заполнить | GET /exercise-logs/{exercise_log_id}/sets | Уточнить | list[SetLogResponse] | Уточнить |
| Заполнить | GET /sets/{set_log_id} | Уточнить | SetLogResponse | Уточнить |
| Заполнить | PATCH /sets/{set_log_id} | Уточнить | SetLogResponse | Уточнить |
| Заполнить | DELETE /sets/{set_log_id} | Уточнить | — | Уточнить |
| Заполнить | POST / | Уточнить | SleepRead | Уточнить |
| Заполнить | GET / | Уточнить | PaginatedResponse[SleepRead] | Уточнить |
| Заполнить | GET /{sleep_id} | Уточнить | SleepRead | Уточнить |
| Заполнить | PATCH /{sleep_id} | Уточнить | SleepRead | Уточнить |
| Заполнить | DELETE /{sleep_id} | Уточнить | — | Уточнить |
| Заполнить | POST  | Уточнить | StudyStateResponse | Уточнить |
| Заполнить | GET  | Уточнить | list[StudyStateResponse] | Уточнить |
| Заполнить | GET /{study_state_id} | Уточнить | StudyStateResponse | Уточнить |
| Заполнить | DELETE /{study_state_id} | Уточнить | — | Уточнить |
| Заполнить | POST  | Уточнить | StudyTestResultResponse | Уточнить |
| Заполнить | GET  | Уточнить | list[StudyTestResultResponse] | Уточнить |
| Заполнить | GET /{result_id} | Уточнить | StudyTestResultResponse | Уточнить |
| Заполнить | DELETE /{result_id} | Уточнить | — | Уточнить |
| Заполнить | POST /supplement-intakes | Уточнить | SupplementIntakeResponse | Уточнить |
| Заполнить | GET /supplement-intakes | Уточнить | list[SupplementIntakeResponse] | Уточнить |
| Заполнить | GET /supplement-intakes/date-range | Уточнить | list[SupplementIntakeResponse] | Уточнить |
| Заполнить | GET /supplement-intakes/status/{intake_status} | Уточнить | list[SupplementIntakeResponse] | Уточнить |
| Заполнить | GET /supplement-intakes/{intake_id} | Уточнить | SupplementIntakeResponse | Уточнить |
| Заполнить | GET /user-supplements/{user_supplement_id}/intakes | Уточнить | list[SupplementIntakeResponse] | Уточнить |
| Заполнить | PATCH /supplement-intakes/{intake_id} | Уточнить | SupplementIntakeResponse | Уточнить |
| Заполнить | DELETE /supplement-intakes/{intake_id} | Уточнить | — | Уточнить |
| Заполнить | POST / | Уточнить | SupplementResponse | Уточнить |
| Заполнить | GET / | Уточнить | list[SupplementResponse] | Уточнить |
| Заполнить | GET /{supplement_id} | Уточнить | SupplementResponse | Уточнить |
| Заполнить | PATCH /{supplement_id} | Уточнить | SupplementResponse | Уточнить |
| Заполнить | DELETE /{supplement_id} | Уточнить | — | Уточнить |
| Заполнить | GET /me | Уточнить | list[UserAchievementResponse] | Уточнить |
| Заполнить | GET /{user_achievement_id} | Уточнить | UserAchievementResponse | Уточнить |
| Заполнить | POST /user-supplements | Уточнить | UserSupplementResponse | Уточнить |
| Заполнить | GET /user-supplements | Уточнить | list[UserSupplementResponse] | Уточнить |
| Заполнить | GET /user-supplements/{user_supplement_id} | Уточнить | UserSupplementResponse | Уточнить |
| Заполнить | PATCH /user-supplements/{user_supplement_id} | Уточнить | UserSupplementResponse | Уточнить |
| Заполнить | DELETE /user-supplements/{user_supplement_id} | Уточнить | — | Уточнить |
| Заполнить | GET /me | Уточнить | UserResponse | Уточнить |
| Заполнить | POST /register | Уточнить | UserResponse | Уточнить |
| Заполнить | GET /admin-panel | Уточнить | UserResponse | Уточнить |
| Заполнить | GET /premium-content | Уточнить | UserResponse | Уточнить |
| Заполнить | POST /refresh | Уточнить | Token | Уточнить |
| Заполнить | POST /logout | Уточнить | — | Уточнить |
| Заполнить | GET /{user_id} | Уточнить | UserResponse | Уточнить |
| Заполнить | POST /programs/{program_id}/days | Уточнить | WorkoutDayResponse | Уточнить |
| Заполнить | GET /programs/{program_id}/days | Уточнить | list[WorkoutDayResponse] | Уточнить |
| Заполнить | GET /programs/{program_id}/days/active | Уточнить | list[WorkoutDayResponse] | Уточнить |
| Заполнить | GET /programs/{program_id}/days/archived | Уточнить | list[WorkoutDayResponse] | Уточнить |
| Заполнить | GET /days/search | Уточнить | list[WorkoutDayResponse] | Уточнить |
| Заполнить | GET /days/{day_id} | Уточнить | WorkoutDayResponse | Уточнить |
| Заполнить | PATCH /days/{day_id} | Уточнить | WorkoutDayResponse | Уточнить |
| Заполнить | PATCH /days/{day_id}/archive | Уточнить | WorkoutDayResponse | Уточнить |
| Заполнить | PATCH /days/{day_id}/unarchive | Уточнить | WorkoutDayResponse | Уточнить |
| Заполнить | DELETE /days/{day_id} | Уточнить | — | Уточнить |
| Заполнить | POST /days/{workout_day_id}/exercises | Уточнить | WorkoutExerciseResponse | Уточнить |
| Заполнить | GET /days/{workout_day_id}/exercises | Уточнить | list[WorkoutExerciseResponse] | Уточнить |
| Заполнить | GET /workout-exercises/{workout_exercise_id} | Уточнить | WorkoutExerciseResponse | Уточнить |
| Заполнить | PATCH /workout-exercises/{workout_exercise_id} | Уточнить | WorkoutExerciseResponse | Уточнить |
| Заполнить | DELETE /workout-exercises/{workout_exercise_id} | Уточнить | — | Уточнить |
| Заполнить | POST /workout-programs | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | GET /workout-programs/me | Уточнить | PaginatedResponse[WorkoutProgramResponse] | Уточнить |
| Заполнить | GET /workout-programs/me/archived | Уточнить | list[WorkoutProgramResponse] | Уточнить |
| Заполнить | GET /workout-programs/me/active | Уточнить | list[WorkoutProgramResponse] | Уточнить |
| Заполнить | GET /workout-programs/me/{program_id} | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | GET /workout-programs/public | Уточнить | PaginatedResponse[WorkoutProgramResponse] | Уточнить |
| Заполнить | GET /workout-programs/search | Уточнить | list[WorkoutProgramResponse] | Уточнить |
| Заполнить | GET /workout-programs/{program_id} | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | PATCH /workout-programs/{program_id} | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | PATCH /workout-programs/{program_id}/archive | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | PATCH /workout-programs/{program_id}/unarchive | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | PATCH /workout-programs/{program_id}/public | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | PATCH /workout-programs/{program_id}/private | Уточнить | WorkoutProgramResponse | Уточнить |
| Заполнить | DELETE /workout-programs/{program_id} | Уточнить | — | Уточнить |
| Заполнить | POST  | Уточнить | WorkoutSessionResponse | Уточнить |
| Заполнить | GET /me | Уточнить | list[WorkoutSessionResponse] | Уточнить |
| Заполнить | GET /active | Уточнить | WorkoutSessionResponse \| None | Уточнить |
| Заполнить | GET /{session_id} | Уточнить | WorkoutSessionResponse | Уточнить |
| Заполнить | GET /day/{workout_day_id} | Уточнить | list[WorkoutSessionResponse] | Уточнить |
| Заполнить | PATCH /{session_id} | Уточнить | WorkoutSessionResponse | Уточнить |
| Заполнить | PATCH /{session_id}/finish | Уточнить | WorkoutSessionResponse | Уточнить |
| Заполнить | DELETE /{session_id} | Уточнить | — | Уточнить |

# 9. ПОРЯДОК ИНТЕГРАЦИИ

1. Подтвердить Base URL и OpenAPI.
2. Согласовать JSON-контракты.
3. Настроить CORS.
4. Определить механизм авторизации.
5. Создать единый api.js на frontend.
6. Подключить авторизацию.
7. Подключить первый endpoint.
8. Проверить запросы через DevTools Network.
9. Подключить остальные экраны.
10. Проверить обработку ошибок и права доступа.

# 10. ОГРАНИЧЕНИЯ АНАЛИЗАТОРА

- Backend не исполняется.
- PostgreSQL не опрашивается.
- Runtime JSON не вычисляется.
- Динамические URL могут требовать ручной проверки.
- Права доступа требуют ручной проверки.
- Обязательность полей Pydantic определяется предварительно.
- Вызовы services и repositories являются статическими подсказками.

