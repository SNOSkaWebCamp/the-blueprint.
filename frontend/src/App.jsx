import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8002';
const USER_ID = Number(import.meta.env.VITE_USER_ID || 1);

export default function App() {
  const [screen, setScreen] = useState('home');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedArticle, setSelectedArticle] = useState(null);

  const [draftId, setDraftId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [coverPath, setCoverPath] = useState('');
  const [textBlock, setTextBlock] = useState('');
  const [importantBlock, setImportantBlock] = useState('');
  const [notice, setNotice] = useState('');

  const fetchMyLongreads = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const headers = { 'X-User-Id': String(USER_ID) };
      const [draftRes, pubRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/me/longreads?status=draft`, { headers }),
        fetch(`${API_URL}/api/v1/me/longreads?status=published`, { headers }),
      ]);

      if (!draftRes.ok || !pubRes.ok) {
        throw new Error('Не удалось загрузить список материалов с сервера');
      }

      const drafts = await draftRes.json();
      const published = await pubRes.json();
      setArticles([...drafts, ...published]);
    } catch (err) {
      setErrorMsg(err.message || 'Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (screen === 'home') {
      fetchMyLongreads();
    }
  }, [screen]);

  const handleOpenArticle = async (id) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/v1/longreads/${id}`, {
        headers: { 'X-User-Id': String(USER_ID) },
      });
      if (!res.ok) throw new Error('Не удалось открыть лонгрид');
      const data = await res.json();
      setSelectedArticle(data);
      setScreen('article');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCreate = async () => {
    setErrorMsg('');
    setNotice('');
    try {
      const res = await fetch(`${API_URL}/api/v1/longreads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': String(USER_ID),
        },
        body: JSON.stringify({ author_id: USER_ID }),
      });
      if (!res.ok) throw new Error('Не удалось создать черновик');
      const data = await res.json();

      setDraftId(data.id);
      setTitle('');
      setDescription('');
      setTagsInput('');
      setCoverPath('');
      setTextBlock('');
      setImportantBlock('');
      setScreen('create');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !draftId) return;

    setNotice('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_URL}/api/v1/longreads/${draftId}/cover`, {
        method: 'POST',
        headers: { 'X-User-Id': String(USER_ID) },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Ошибка при загрузке обложки');
      }
      setCoverPath(data.cover_path || '');
      setNotice('Обложка загружена!');
    } catch (err) {
      setNotice(`Ошибка: ${err.message}`);
    }
  };

  const saveDraftData = async () => {
    const headers = {
      'Content-Type': 'application/json',
      'X-User-Id': String(USER_ID),
    };

    const patchRes = await fetch(`${API_URL}/api/v1/longreads/${draftId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ title, description }),
    });
    if (!patchRes.ok) {
      const errData = await patchRes.json();
      throw new Error(errData.detail || 'Ошибка сохранения названия и описания');
    }

    const tagsArray = tagsInput
      .split(/[\s,#]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    await fetch(`${API_URL}/api/v1/longreads/${draftId}/tags`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ tags: tagsArray }),
    });

    let currentOrder = 1;
    if (textBlock.trim()) {
      await fetch(`${API_URL}/api/v1/longreads/${draftId}/blocks`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: 'text',
          content: textBlock.trim(),
          order: currentOrder++,
        }),
      });
    }

    if (importantBlock.trim()) {
      await fetch(`${API_URL}/api/v1/longreads/${draftId}/blocks`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: 'important',
          content: importantBlock.trim(),
          order: currentOrder++,
        }),
      });
    }
  };

  const handleSaveDraftClick = async () => {
    setNotice('');
    try {
      await saveDraftData();
      setNotice('Черновик сохранён!');
    } catch (err) {
      setNotice(`Ошибка: ${err.message}`);
    }
  };

  const handlePublishClick = async () => {
    setNotice('');
    try {
      await saveDraftData();
      const pubRes = await fetch(`${API_URL}/api/v1/longreads/${draftId}/publish`, {
        method: 'PATCH',
        headers: { 'X-User-Id': String(USER_ID) },
      });
      if (!pubRes.ok) {
        const errData = await pubRes.json();
        throw new Error(errData.detail || 'Заполните все обязательные поля и обложку');
      }
      setScreen('home');
    } catch (err) {
      setNotice(`Ошибка публикации: ${err.message}`);
    }
  };

  const handleDeleteArticle = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_URL}/api/v1/longreads/${id}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': String(USER_ID) },
      });
      if (res.ok) {
        setArticles((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      setErrorMsg('Не удалось удалить материал');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F0]">
      <header className="bg-[#0A224E] text-white px-8 py-4 flex justify-between items-center">
        <button
          onClick={() => setScreen('home')}
          className="text-2xl font-serif tracking-wide cursor-pointer"
        >
          Логотип
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-200">ID: {USER_ID}</span>
          <div className="w-8 h-8 rounded-full bg-white"></div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {errorMsg && (
          <div className="max-w-5xl mx-auto px-8 pt-4 w-full">
            <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-2 rounded text-xs">
              {errorMsg} (Проверь, запущен ли сервер на {API_URL})
            </div>
          </div>
        )}

        {screen === 'home' && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full">
            <div className="flex justify-between items-start mb-8">
              <h1 className="text-3xl font-serif font-bold tracking-wide text-gray-900 uppercase">
                МОИ МАТЕРИАЛЫ
              </h1>
              <button
                onClick={handleStartCreate}
                className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white text-sm px-4 py-1.5 rounded-md transition cursor-pointer"
              >
                + Добавить новый
              </button>
            </div>

            {loading ? (
              <p className="text-sm text-gray-600">Загрузка материалов...</p>
            ) : articles.length === 0 ? (
              <p className="text-sm text-gray-600">
                Пока нет ни одного материала. Нажмите «+ Добавить новый», чтобы создать первый!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {articles.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleOpenArticle(item.id)}
                    className="bg-white border border-gray-300 rounded-md p-4 h-44 flex flex-col justify-between hover:shadow-md transition cursor-pointer relative group"
                  >
                    <h2 className="text-xs font-serif font-bold uppercase text-gray-900 border-b border-gray-200 pb-2 pr-4">
                      {item.title || 'Без названия'}
                    </h2>
                    <div className="flex justify-between items-center text-xs text-gray-500 pt-2 border-t border-gray-100">
                      <span>
                        Статус: {item.status === 'published' ? 'опубликовано' : 'черновик'}
                      </span>
                      <button
                        onClick={(e) => handleDeleteArticle(item.id, e)}
                        className="text-red-500 hover:text-red-700 text-xs"
                        title="Удалить"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {screen === 'create' && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-serif font-bold uppercase text-gray-900">
                КОНСТРУКТОР ЛОНГРИДА (Черновик #{draftId})
              </h1>
              <button
                onClick={() => setScreen('home')}
                className="text-xs text-gray-600 hover:underline"
              >
                ← К списку
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="md:col-span-2 flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    НАЗВАНИЕ (от 2 до 100 символов)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Введите заголовок статьи"
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    ОПИСАНИЕ
                  </label>
                  <textarea
                    rows="2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Краткое описание для публикации"
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    ТЕГИ (через пробел или запятую)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="учёба, общежитие, лайфхаки"
                    className="w-2/3 bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <label className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white rounded-md h-44 flex flex-col items-center justify-center cursor-pointer transition overflow-hidden relative">
                  {coverPath ? (
                    <img
                      src={`${API_URL.replace(/\/$/, '')}/${coverPath.replace(/^\/+/, '')}`}
                      alt="Обложка"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <span className="text-4xl font-light mb-2">+</span>
                      <span className="text-xs text-center px-2">
                        Загрузить обложку (JPG/PNG до 5 МБ)
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    className="hidden"
                    accept="image/jpeg,image/png"
                    onChange={handleCoverUpload}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-4 mb-6">
              <textarea
                rows="3"
                placeholder="Текстовый абзац (обязателен для публикации)"
                value={textBlock}
                onChange={(e) => setTextBlock(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:border-[#2A3F68]"
              />
              <textarea
                rows="2"
                placeholder="Важное примечание (необязательно)"
                value={importantBlock}
                onChange={(e) => setImportantBlock(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:border-[#2A3F68]"
              />
            </div>

            {notice && (
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-[#0A224E] text-white text-xs px-3 py-1.5 rounded-md">
                  {notice}
                </span>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  className="bg-[#0A224E] text-white text-xs px-3 py-1.5 rounded-md"
                >
                  Ок
                </button>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleSaveDraftClick}
                className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white text-xs px-4 py-2 rounded-md transition cursor-pointer"
              >
                Сохранить как черновик
              </button>
              <button
                type="button"
                onClick={handlePublishClick}
                className="bg-[#566789] hover:bg-[#435270] text-white text-xs px-6 py-2 rounded-md transition cursor-pointer"
              >
                Опубликовать
              </button>
            </div>
          </div>
        )}

        {screen === 'article' && selectedArticle && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full flex flex-col md:flex-row gap-6 items-start">
            <button
              onClick={() => setScreen('home')}
              className="bg-[#0A224E] hover:bg-[#1e2f50] text-white text-xs px-4 py-1.5 rounded-md transition cursor-pointer"
            >
              Назад
            </button>

            <div className="flex-1 max-w-3xl w-full">
              {selectedArticle.cover_path ? (
                <img
                 src={`${API_URL.replace(/\/$/, '')}/${selectedArticle.cover_path.replace(/^\/+/, '')}`}
                  alt={selectedArticle.title}
                  className="w-full h-64 object-cover rounded-sm mb-4"
                />
              ) : (
                <div className="w-full h-64 bg-[#2A3F68] rounded-sm mb-4"></div>
              )}

              <h1 className="text-xl font-serif font-bold uppercase text-gray-900 mb-1">
                {selectedArticle.title || 'Без названия'}
              </h1>
              <p className="text-xs text-gray-700 mb-4">
                Автор ID: {selectedArticle.author_id} &nbsp;
                {selectedArticle.tags?.length > 0 &&
                  `Теги: ${selectedArticle.tags.map((t) => `#${t.name || t}`).join(' ')}`}
              </p>

              {selectedArticle.description && (
                <p className="text-sm font-medium text-gray-700 mb-4">
                  {selectedArticle.description}
                </p>
              )}

              <div className="flex flex-col gap-4">
                {selectedArticle.blocks?.map((block) =>
                  block.type === 'important' ? (
                    <div
                      key={block.id}
                      className="bg-[#2A3F68] text-white text-xs px-4 py-3 rounded-md"
                    >
                      {block.content}
                    </div>
                  ) : (
                    <p key={block.id} className="text-sm text-gray-800 leading-relaxed">
                      {block.content}
                    </p>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-[#0A224E] text-white text-center py-4 text-xs mt-auto">
        © Кампус, 2026
      </footer>
    </div>
  );
}

