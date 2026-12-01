
/**
 * scan-backend-fixed.js
 *
 * Структура:
 * Python_project/
 *   fitness/
 *     app/             BACKEND
 *       main.py
 *       api/
 *       schemas/
 *       models/
 *       services/
 *       repositories/
 *
 *   front/             FRONTEND
 *
 * Запуск из Python_project:
 *   node scan-backend-fixed.js
 *
 * Требования:
 *   Node.js 18+
 *   Python 3.8+
 *
 * Результат:
 *   front/frontend-api-docs/frontend-api-docs.md
 *   front/frontend-api-docs/frontend-api-docs.json
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);

function getOption(name) {
    const index = args.indexOf(name);
    return index >= 0 ? args[index + 1] : undefined;
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const cwd = process.cwd();

// Автоматическое определение корня проекта
const projectRoot = fs.existsSync(
    path.join(cwd, "fitness", "app")
)
    ? cwd
    : fs.existsSync(path.join(scriptDir, "fitness", "app"))
        ? scriptDir
        : cwd;

// Пути проекта
const backendDir = path.resolve(
    cwd,
    getOption("--backend") ||
    args.find(arg => !arg.startsWith("--")) ||
    path.join(projectRoot, "fitness", "app")
);

const frontendDir = path.resolve(
    cwd,
    getOption("--frontend") ||
    path.join(projectRoot, "front")
);

const outputDir = path.resolve(
    cwd,
    getOption("--out") ||
    path.join(frontendDir, "frontend-api-docs")
);

// Проверка backend
if (!fs.existsSync(backendDir)) {
    console.error("Backend не найден:");
    console.error(backendDir);
    console.error("Проверь структуру Python_project/fitness/app");
    process.exit(1);
}

if (!fs.statSync(backendDir).isDirectory()) {
    console.error("Путь backend должен указывать на папку.");
    process.exit(1);
}

// Исключаем ненужные папки
const ignoredDirs = new Set([
    ".git",
    "__pycache__",
    "venv",
    ".venv",
    "env",
    "node_modules",
    ".idea",
    ".pytest_cache",
    "migrations"
]);

const pythonFiles = [];

// Рекурсивный обход Python-проекта
function walk(dir) {
    for (const entry of fs.readdirSync(dir, {
        withFileTypes: true
    })) {
        if (ignoredDirs.has(entry.name)) continue;

        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            walk(fullPath);
        } else if (
            entry.isFile() &&
            entry.name.endsWith(".py")
        ) {
            pythonFiles.push(fullPath);
        }
    }
}

walk(backendDir);

if (!pythonFiles.length) {
    console.error("Python-файлы не найдены.");
    process.exit(1);
}

// Python AST analyzer
// Код backend не исполняется.
const PYTHON_ANALYZER = String.raw`

import ast
import json
import sys
import os


def source(node):
    if node is None:
        return None

    try:
        return ast.unparse(node)
    except Exception:
        return ""


def get_value(node):
    if node is None:
        return None

    if isinstance(node, ast.Constant):
        return node.value

    if isinstance(node, (ast.List, ast.Tuple, ast.Set)):
        return [get_value(x) for x in node.elts]

    if isinstance(node, ast.Dict):
        return {
            str(get_value(k)): get_value(v)
            for k, v in zip(node.keys, node.values)
        }

    return source(node)


def call_name(node):

    if isinstance(node, ast.Call):
        node = node.func

    if isinstance(node, ast.Name):
        return node.id

    if isinstance(node, ast.Attribute):
        return call_name(node.value) + "." + node.attr

    return source(node)


def get_keyword(call, name):

    if not isinstance(call, ast.Call):
        return None

    for keyword in call.keywords:
        if keyword.arg == name:
            return keyword.value

    return None


def get_arguments(function):

    args = function.args

    positional = list(args.posonlyargs) + list(args.args)

    defaults = (
        [None] * (len(positional) - len(args.defaults))
        + list(args.defaults)
    )

    result = []

    for arg, default in zip(positional, defaults):

        annotation = source(arg.annotation)

        default_value = (
            source(default)
            if default is not None
            else None
        )

        marker = None

        if isinstance(default, ast.Call):
            marker = call_name(default.func)

        location = "unknown"

        if marker:

            leaf = marker.split(".")[-1].lower()

            if leaf in (
                "path",
                "query",
                "header",
                "cookie",
                "body",
                "form",
                "file"
            ):
                location = leaf

            elif leaf == "depends":
                location = "dependency"

        elif annotation and any(
            x in annotation
            for x in (
                "BaseModel",
                "Schema",
                "Create",
                "Update"
            )
        ):
            location = "body (предположение)"

        elif arg.arg in ("request", "response"):
            location = "framework"

        elif (
            default is None
            and annotation
            and any(
                x in annotation
                for x in ("str", "int", "float", "bool", "UUID")
            )
        ):
            location = "query (предположение)"

        result.append({
            "name": arg.arg,
            "type": annotation or "не указано",
            "default": default_value,
            "required": default is None,
            "location": location,
            "marker": marker
        })

    for arg, default in zip(
        args.kwonlyargs,
        args.kw_defaults
    ):

        marker = (
            call_name(default.func)
            if isinstance(default, ast.Call)
            else None
        )

        leaf = (
            marker.split(".")[-1].lower()
            if marker else ""
        )

        location = (
            leaf
            if leaf in (
                "path", "query", "header",
                "cookie", "body", "form", "file"
            )
            else "dependency"
            if leaf == "depends"
            else "unknown"
        )

        result.append({
            "name": arg.arg,
            "type": source(arg.annotation) or "не указано",
            "default": source(default) if default else None,
            "required": default is None,
            "location": location,
            "marker": marker
        })

    return result


def get_class_fields(cls):

    fields = []

    for item in cls.body:

        if isinstance(item, ast.AnnAssign):

            if isinstance(item.target, ast.Name):

                fields.append({
                    "name": item.target.id,
                    "type": source(item.annotation) or "не указано",
                    "default": source(item.value),
                    "required": item.value is None
                })

        elif isinstance(item, ast.Assign):

            for target in item.targets:

                if (
                    isinstance(target, ast.Name)
                    and isinstance(item.value, ast.Call)
                ):

                    if call_name(
                        item.value.func
                    ).split(".")[-1] in (
                        "Column",
                        "mapped_column"
                    ):

                        fields.append({
                            "name": target.id,
                            "type": source(item.value),
                            "default": None,
                            "required": False
                        })

    return fields


def get_calls(node):

    calls = []

    for item in ast.walk(node):

        if isinstance(item, ast.Call):

            name = call_name(item.func)

            if "." in name:
                calls.append(name)

    return sorted(set(calls))


def analyze_file(filename, root):

    relative = os.path.relpath(
        filename,
        root
    ).replace("\\\\", "/")

    try:

        with open(filename, encoding="utf-8") as file:
            content = file.read()

        tree = ast.parse(content, filename=filename)

    except Exception as error:

        return {
            "file": relative,
            "parse_error": str(error),
            "routers": [],
            "includes": [],
            "endpoints": [],
            "classes": [],
            "functions": []
        }

    routers = []
    includes = []
    endpoints = []
    classes = []
    functions = []

    for node in ast.walk(tree):

        # APIRouter
        if isinstance(node, (ast.Assign, ast.AnnAssign)):

            targets = (
                node.targets
                if isinstance(node, ast.Assign)
                else [node.target]
            )

            value = node.value

            if (
                isinstance(value, ast.Call)
                and call_name(value.func).split(".")[-1]
                == "APIRouter"
            ):

                name = next(
                    (
                        target.id
                        for target in targets
                        if isinstance(target, ast.Name)
                    ),
                    "unknown"
                )

                routers.append({
                    "name": name,
                    "prefix": get_value(
                        get_keyword(value, "prefix")
                    ),
                    "tags": get_value(
                        get_keyword(value, "tags")
                    )
                })

        # include_router
        if (
            isinstance(node, ast.Call)
            and call_name(node.func).split(".")[-1]
            == "include_router"
        ):

            router = (
                source(node.args[0])
                if node.args else "unknown"
            )

            includes.append({
                "router": router,
                "prefix": get_value(
                    get_keyword(node, "prefix")
                )
            })

        # Classes
        if isinstance(node, ast.ClassDef):

            bases = [
                source(base)
                for base in node.bases
            ]

            is_schema = any(
                "BaseModel" in base
                for base in bases
            )

            is_model = (
                any(
                    x in " ".join(bases)
                    for x in ("DeclarativeBase", "Base")
                )
                and not is_schema
            ) or "models" in relative.lower()

            kind = (
                "schema" if is_schema
                else "model" if is_model
                else "class"
            )

            classes.append({
                "name": node.name,
                "bases": bases,
                "fields": get_class_fields(node),
                "file": relative,
                "kind": kind
            })

        # Functions and endpoints
        if isinstance(
            node,
            (ast.FunctionDef, ast.AsyncFunctionDef)
        ):

            calls = get_calls(node)
            parameters = get_arguments(node)

            functions.append({
                "name": node.name,
                "args": parameters,
                "return_type": source(node.returns),
                "calls": calls,
                "file": relative,
                "line": node.lineno
            })

            for decorator in node.decorator_list:

                call = (
                    decorator
                    if isinstance(decorator, ast.Call)
                    else None
                )

                name = call_name(
                    call.func if call else decorator
                )

                parts = name.split(".")
                method = parts[-1].upper()

                if method not in (
                    "GET", "POST", "PUT",
                    "PATCH", "DELETE",
                    "OPTIONS", "HEAD"
                ):
                    continue

                route = (
                    get_value(call.args[0])
                    if call and call.args
                    else None
                )

                if not isinstance(route, str):
                    continue

                endpoints.append({

                    "method": method,
                    "router": (
                        parts[-2]
                        if len(parts) > 1
                        else "app"
                    ),
                    "path": route,
                    "function": node.name,
                    "file": relative,
                    "line": node.lineno,
                    "parameters": parameters,
                    "return_type": source(node.returns),
                    "response_model": source(
                        get_keyword(call, "response_model")
                    ),
                    "status_code": get_value(
                        get_keyword(call, "status_code")
                    ),
                    "dependencies": [
                        p for p in parameters
                        if p["location"] == "dependency"
                    ],
                    "calls": calls
                })

    return {
        "file": relative,
        "routers": routers,
        "includes": includes,
        "endpoints": endpoints,
        "classes": classes,
        "functions": functions
    }


files = [
    analyze_file(filename, sys.argv[1])
    for filename in sys.argv[2:]
]

print(json.dumps(files, ensure_ascii=False))

`;

// Запуск Python-анализатора
const pythonCommand = process.env.PYTHON || (
    process.platform === "win32" ? "python" : "python3"
);

const result = spawnSync(
    pythonCommand,
    [
        "-c",
        PYTHON_ANALYZER,
        backendDir,
        ...pythonFiles
    ],
    {
        encoding: "utf8",
        maxBuffer: 50 * 1024 * 1024
    }
);

if (result.error || result.status !== 0) {

    console.error("Ошибка Python AST-анализатора.");

    console.error(
        result.error?.message ||
        result.stderr
    );

    process.exit(1);
}

let parsed;

try {
    parsed = JSON.parse(result.stdout);
} catch (error) {

    console.error("Ошибка чтения результата Python.");

    console.error(error.message);
    console.error(result.stderr);

    process.exit(1);
}

// Общий результат
const report = {

    generatedAt: new Date().toISOString(),

    backendPath: backendDir,

    frontendPath: frontendDir,

    files: parsed,

    endpoints: parsed.flatMap(
        file => file.endpoints || []
    ),

    routers: parsed.flatMap(
        file => file.routers || []
    ),

    includes: parsed.flatMap(
        file => file.includes || []
    ),

    classes: parsed.flatMap(
        file => file.classes || []
    ),

    functions: parsed.flatMap(
        file => file.functions || []
    ),

    parseErrors: parsed
        .filter(file => file.parse_error)
        .map(file => ({
            file: file.file,
            error: file.parse_error
        }))
};

const schemas = report.classes.filter(
    c => c.kind === "schema" ||
    /Schema|Create|Update|Response|Out$/.test(c.name)
);

const models = report.classes.filter(
    c => c.kind === "model"
);

const services = report.functions.filter(
    f => /services/i.test(f.file)
);

const repositories = report.functions.filter(
    f => /repositories|repository|repos/i.test(f.file)
);

const serviceClasses = report.classes.filter(
    c => /services/i.test(c.file)
);

const repositoryClasses = report.classes.filter(
    c => /repositories|repository|repos/i.test(c.file)
);

function code(value) {
    return "`" + String(value ?? "—")
        .replaceAll("`", "'") + "`";
}

function cell(value) {
    return String(value ?? "—")
        .replaceAll("|", "\\|")
        .replaceAll("\n", " ");
}

// Генерация Markdown
function buildMarkdown() {

    let md = `# Backend API — документация для Frontend\n\n`;

    md += `Дата: ${report.generatedAt}\n\n`;

    md += `Backend: ${backendDir}\n\n`;

    md += `Frontend: ${frontendDir}\n\n`;

    md += `## Общая статистика\n\n`;

    md += `- Python-файлов: ${parsed.length}\n`;
    md += `- Endpoints: ${report.endpoints.length}\n`;
    md += `- Схем: ${schemas.length}\n`;
    md += `- Моделей: ${models.length}\n`;
    md += `- Services: ${services.length}\n`;
    md += `- Repositories: ${repositories.length}\n\n`;

    md += `> Отчёт построен статическим анализом. `
        + `Все предположения необходимо проверить с backend-разработчиком.\n\n`;

    // ENDPOINTS
    md += `# 1. API ENDPOINTS\n\n`;

    if (!report.endpoints.length) {
        md += `Endpoints не обнаружены.\n\n`;
    }

    for (const endpoint of report.endpoints) {

        md += `## ${endpoint.method} ${endpoint.path}\n\n`;

        md += `- Файл: ${code(endpoint.file)}\n`;
        md += `- Строка: ${endpoint.line}\n`;
        md += `- Функция: ${code(endpoint.function)}\n`;
        md += `- Router: ${code(endpoint.router)}\n`;

        if (endpoint.response_model) {
            md += `- Response model: ${code(endpoint.response_model)}\n`;
        }

        if (endpoint.return_type) {
            md += `- Return type: ${code(endpoint.return_type)}\n`;
        }

        if (endpoint.status_code) {
            md += `- HTTP status: ${code(endpoint.status_code)}\n`;
        }

        md += `\n### Параметры запроса\n\n`;

        md += `| Имя | Тип | Расположение | Обязательный | Default |\n`;
        md += `|---|---|---|---|---|\n`;

        for (const parameter of endpoint.parameters) {

            md += `| ${cell(parameter.name)} `;
            md += `| ${cell(parameter.type)} `;
            md += `| ${cell(parameter.location)} `;
            md += `| ${parameter.required ? "Да" : "Нет"} `;
            md += `| ${cell(parameter.default || parameter.marker)} |\n`;
        }

        if (!endpoint.parameters.length) {
            md += `| — | — | — | — | — |\n`;
        }

        md += `\n### Связанные вызовы\n\n`;

        if (endpoint.calls.length) {
            for (const call of endpoint.calls) {
                md += `- ${code(call)}\n`;
            }
        } else {
            md += `Не обнаружены.\n`;
        }

        md += `\n### Что уточнить у backend-разработчика\n\n`;

        md += `- Точный JSON body.\n`;
        md += `- Пример JSON response.\n`;
        md += `- HTTP-коды ошибок.\n`;
        md += `- Требуется ли авторизация.\n`;
        md += `- Какие роли имеют доступ.\n`;
        md += `- Какие поля обязательны.\n`;
        md += `- Есть ли пагинация и фильтрация.\n`;
        md += `- Какой экран frontend использует endpoint.\n\n`;
    }

    // ROUTERS
    md += `# 2. ROUTERS\n\n`;

    for (const router of report.routers) {

        md += `- ${code(router.name)} `;
        md += `prefix: ${code(router.prefix || "/")} `;
        md += `tags: ${code(JSON.stringify(router.tags || []))}\n`;
    }

    md += `\n## Подключение роутеров\n\n`;

    for (const include of report.includes) {

        md += `- Router: ${code(include.router)} `;
        md += `prefix: ${code(include.prefix || "не указан")}\n`;
    }

    md += `\n> Итоговый URL может включать несколько префиксов: `
        + `префикс приложения, роутера и endpoint.\n\n`;

    // SCHEMAS
    md += `# 3. PYDANTIC SCHEMAS\n\n`;

    for (const schema of schemas) {

        md += `## ${schema.name}\n\n`;

        md += `Файл: ${code(schema.file)}\n\n`;

        md += `| Поле | Тип | Обязательное по синтаксису | Default |\n`;
        md += `|---|---|---|---|\n`;

        for (const field of schema.fields) {

            md += `| ${cell(field.name)} `;
            md += `| ${cell(field.type)} `;
            md += `| ${field.required ? "Да" : "Нет"} `;
            md += `| ${cell(field.default)} |\n`;
        }

        if (!schema.fields.length) {
            md += `| — | — | — | — |\n`;
        }

        md += `\n`;
    }

    // MODELS
    md += `# 4. DATABASE MODELS\n\n`;

    for (const model of models) {

        md += `## ${model.name}\n\n`;

        md += `Файл: ${code(model.file)}\n\n`;

        md += `| Поле | Определение |\n`;
        md += `|---|---|\n`;

        for (const field of model.fields) {

            md += `| ${cell(field.name)} `;
            md += `| ${cell(field.type)} |\n`;
        }

        if (!model.fields.length) {
            md += `| — | — |\n`;
        }

        md += `\n`;
    }

    // SERVICES
    md += `# 5. SERVICES\n\n`;

    for (const service of serviceClasses) {
        md += `- Class ${code(service.name)} — ${code(service.file)}\n`;
    }

    for (const service of services) {
        md += `- Function ${code(service.name)} — ${code(service.file)}:${service.line}\n`;
    }

    if (!services.length && !serviceClasses.length) {
        md += `Services не найдены.\n`;
    }

    // REPOSITORIES
    md += `\n# 6. REPOSITORIES\n\n`;

    for (const repository of repositoryClasses) {
        md += `- Class ${code(repository.name)} — ${code(repository.file)}\n`;
    }

    for (const repository of repositories) {
        md += `- Function ${code(repository.name)} — ${code(repository.file)}:${repository.line}\n`;
    }

    if (!repositories.length && !repositoryClasses.length) {
        md += `Repositories не найдены.\n`;
    }

    // FRONTEND QUESTIONS
    md += `\n# 7. ОБЯЗАТЕЛЬНЫЕ ВОПРОСЫ BACKEND-РАЗРАБОТЧИКУ\n\n`;

    const questions = [

        "Какой Base URL API в development и production?",

        "Какой общий API prefix: /api, /api/v1 или другой?",

        "Какой итоговый URL каждого endpoint с учётом include_router?",

        "Какие точные JSON body принимает каждый POST/PUT/PATCH?",

        "Какие точные JSON response возвращает каждый endpoint?",

        "Какие параметры передаются через path, query, headers и body?",

        "Какие поля обязательные, nullable и какие имеют default?",

        "Какие ограничения валидации существуют?",

        "Какие enum-значения допустимы?",

        "Какой формат ошибок API?",

        "Какие HTTP-статусы возвращаются?",

        "Как устроена авторизация: JWT, Bearer или cookies?",

        "Как получить, обновить и отозвать токен?",

        "Какие endpoints доступны без авторизации?",

        "Какие роли и права доступа предусмотрены?",

        "Какие endpoints требуют конкретные permissions?",

        "Какие CORS origins разрешены?",

        "Используется ли пагинация?",

        "Как устроены поиск, сортировка и фильтры?",

        "Как происходит загрузка и скачивание файлов?",

        "Есть ли WebSocket или Server-Sent Events?",

        "Есть ли экспорт данных?",

        "Какие операции изменяют данные в PostgreSQL?",

        "Какие поля можно редактировать?",

        "Какие действия frontend должен выполнять после успешного запроса?",

        "Где находится OpenAPI JSON и Swagger UI?",

        "Есть ли rate limiting и ограничения запросов?"
    ];

    questions.forEach((question, index) => {
        md += `${index + 1}. ${question}\n`;
    });

    // FRONTEND MAPPING
    md += `\n# 8. СВЯЗЬ FRONTEND И BACKEND\n\n`;

    md += `| Экран frontend | Endpoint | Request | Response | Авторизация |\n`;
    md += `|---|---|---|---|---|\n`;

    for (const endpoint of report.endpoints) {

        md += `| Заполнить | `;
        md += `${cell(endpoint.method + " " + endpoint.path)} | `;
        md += `Уточнить | `;
        md += `${cell(endpoint.response_model || endpoint.return_type)} | `;
        md += `Уточнить |\n`;
    }

    md += `\n# 9. ПОРЯДОК ИНТЕГРАЦИИ\n\n`;

    md += `1. Подтвердить Base URL и OpenAPI.\n`;
    md += `2. Согласовать JSON-контракты.\n`;
    md += `3. Настроить CORS.\n`;
    md += `4. Определить механизм авторизации.\n`;
    md += `5. Создать единый api.js на frontend.\n`;
    md += `6. Подключить авторизацию.\n`;
    md += `7. Подключить первый endpoint.\n`;
    md += `8. Проверить запросы через DevTools Network.\n`;
    md += `9. Подключить остальные экраны.\n`;
    md += `10. Проверить обработку ошибок и права доступа.\n\n`;

    // LIMITATIONS
    md += `# 10. ОГРАНИЧЕНИЯ АНАЛИЗАТОРА\n\n`;

    md += `- Backend не исполняется.\n`;
    md += `- PostgreSQL не опрашивается.\n`;
    md += `- Runtime JSON не вычисляется.\n`;
    md += `- Динамические URL могут требовать ручной проверки.\n`;
    md += `- Права доступа требуют ручной проверки.\n`;
    md += `- Обязательность полей Pydantic определяется предварительно.\n`;
    md += `- Вызовы services и repositories являются статическими подсказками.\n\n`;

    if (report.parseErrors.length) {

        md += `# Ошибки разбора Python\n\n`;

        for (const error of report.parseErrors) {
            md += `- ${code(error.file)}: ${error.error}\n`;
        }
    }

    return md;
}

// Создаём папку отчётов
fs.mkdirSync(outputDir, {
    recursive: true
});

// Сохраняем отчёты
const markdownPath = path.join(
    outputDir,
    "frontend-api-docs.md"
);

const jsonPath = path.join(
    outputDir,
    "frontend-api-docs.json"
);

fs.writeFileSync(
    markdownPath,
    buildMarkdown(),
    "utf8"
);

fs.writeFileSync(
    jsonPath,
    JSON.stringify(report, null, 2),
    "utf8"
);

// Результат
console.log("\n================================");
console.log(" BACKEND ANALYSIS COMPLETED");
console.log("================================\n");

console.log(`Backend: ${backendDir}`);

console.log(`Frontend: ${frontendDir}`);

console.log(`Python files: ${parsed.length}`);

console.log(`Endpoints: ${report.endpoints.length}`);

console.log(`Schemas: ${schemas.length}`);

console.log(`Models: ${models.length}`);

console.log(`Services: ${services.length}`);

console.log(`Repositories: ${repositories.length}`);

console.log(`Parse errors: ${report.parseErrors.length}`);

console.log("\nGenerated files:");

console.log(markdownPath);

console.log(jsonPath);

console.log("\n================================\n");