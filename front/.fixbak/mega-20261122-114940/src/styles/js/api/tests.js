import { config } from '../config.js';
import { api } from './http.js';
import { mockGetTestResults, mockCreateTestResult, mockDeleteTestResult } from './tests-mock.js';

const PATH = '/api/v1/study-test-results';

/** Получает историю. Форма реального ответа сверяется с docs/openapi.json перед интеграцией. */
export async function getTestResults() {
  if (config.USE_MOCKS) return mockGetTestResults();
  // TODO Dev 1: проверить схему ответа и пагинацию после публикации openapi.json.
  return api.get(PATH);
}

/** Локальное сохранение до появления точной схемы создания результата в openapi.json. */
export async function createTestResult(values) {
  if (config.USE_MOCKS) return mockCreateTestResult(values);
  // MOCK: названия полей запроса в текущем docs/openapi.json отсутствуют (файл пустой).
  throw Object.assign(new Error('Подключение результатов тестов к серверу ещё не согласовано.'), { status: 501 });
}

/** Реальный API поддерживает DELETE, но не PATCH. */
export async function deleteTestResult(id) {
  if (config.USE_MOCKS) return mockDeleteTestResult(id);
  return api.delete(`${PATH}/${encodeURIComponent(id)}`);
}
