import { useState } from 'react';
import mockData from './data/mockData.json';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedArticle, setSelectedArticle] = useState(mockData[0]);
  const [savedNotice, setSavedNotice] = useState(false);

  const openArticle = (item) => {
    setSelectedArticle(item);
    setScreen('article');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5F0]">
      {/* Шапка */}
      <header className="bg-[#0A224E] text-white px-8 py-4 flex justify-between items-center">
        <button
          onClick={() => setScreen('home')}
          className="text-2xl font-serif tracking-wide cursor-pointer"
        >
          Логотип
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-200">Аватар</span>
          <div className="w-8 h-8 rounded-full bg-white"></div>
        </div>
      </header>

      {/* Основной контент */}
      <main className="flex-1 flex flex-col">
        {/* ЭКРАН 1: МОИ МАТЕРИАЛЫ */}
        {screen === 'home' && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full">
            <div className="flex justify-between items-start mb-8">
              <h1 className="text-3xl font-serif font-bold tracking-wide text-gray-900 uppercase">
                МОИ МАТЕРИАЛЫ
              </h1>
              <button
                onClick={() => setScreen('create')}
                className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white text-sm px-4 py-1.5 rounded-md transition"
              >
                + Добавить новый
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {mockData.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openArticle(item)}
                  className="bg-white border border-gray-300 rounded-md p-4 h-44 flex flex-col justify-between hover:shadow-md transition cursor-pointer"
                >
                  <h2 className="text-xs font-serif font-bold uppercase text-gray-900 border-b border-gray-200 pb-2">
                    {item.title}
                  </h2>
                  <div className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                    Статус: {item.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ЭКРАН 2: КОНСТРУКТОР ЛОНГРИДА */}
        {screen === 'create' && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full">
            <h1 className="text-2xl font-serif font-bold uppercase text-gray-900 mb-6">
              КОНСТРУКТОР ЛОНГРИДА
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="md:col-span-2 flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    НАЗВАНИЕ
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    ОПИСАНИЕ
                  </label>
                  <textarea
                    rows="2"
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-serif uppercase text-gray-700 mb-1">
                    ТЕГИ
                  </label>
                  <input
                    type="text"
                    className="w-2/3 bg-white border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[#2A3F68]"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <label className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white rounded-md h-44 flex flex-col items-center justify-center cursor-pointer transition">
                  <span className="text-4xl font-light mb-2">✕</span>
                  <span className="text-xs">Загрузить обложку</span>
                  <input type="file" className="hidden" accept="image/*" />
                </label>
              </div>
            </div>

            <div className="mb-4">
              <button
                type="button"
                className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white text-xs px-4 py-1.5 rounded-md transition"
              >
                + Добавить блок
              </button>
            </div>

            <div className="flex flex-col gap-4 mb-6">
              <textarea
                rows="3"
                placeholder="Текстовый абзац"
                className="w-full bg-white border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:border-[#2A3F68]"
              />
              <textarea
                rows="2"
                placeholder="Важное примечание"
                className="w-full bg-white border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:border-[#2A3F68]"
              />
            </div>

            {savedNotice && (
              <div className="flex items-center gap-3 mb-3">
                <span className="bg-[#0A224E] text-white text-xs px-3 py-1 rounded-md">
                  Черновик сохранён!
                </span>
                <button
                  type="button"
                  onClick={() => setSavedNotice(false)}
                  className="bg-[#0A224E] text-white text-xs px-3 py-1 rounded-md"
                >
                  Ок
                </button>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSavedNotice(true)}
                className="bg-[#2A3F68] hover:bg-[#1e2f50] text-white text-xs px-4 py-2 rounded-md transition"
              >
                Сохранить как черновик
              </button>
              <button
                type="button"
                onClick={() => setScreen('home')}
                className="bg-[#566789] hover:bg-[#435270] text-white text-xs px-6 py-2 rounded-md transition"
              >
                Опубликовать
              </button>
            </div>
          </div>
        )}

        {/* ЭКРАН 3: ПРОСМОТР ЛОНГРИДА */}
        {screen === 'article' && (
          <div className="max-w-5xl mx-auto px-8 py-8 w-full flex flex-col md:flex-row gap-6 items-start">
            <button
              onClick={() => setScreen('home')}
              className="bg-[#0A224E] hover:bg-[#1e2f50] text-white text-xs px-4 py-1.5 rounded-md transition"
            >
              Назад
            </button>

            <div className="flex-1 max-w-3xl w-full">
              <div className="w-full h-64 bg-[#2A3F68] rounded-sm mb-4"></div>

              <h1 className="text-xl font-serif font-bold uppercase text-gray-900 mb-1">
                {selectedArticle.title}
              </h1>
              <p className="text-xs text-gray-700 mb-4">
                Автор: {selectedArticle.author} &nbsp; Теги: {selectedArticle.tags}
              </p>

              <p className="text-sm text-gray-800 leading-relaxed mb-6">
                {selectedArticle.content}
              </p>

              {selectedArticle.note && (
                <div className="bg-[#2A3F68] text-white text-xs px-4 py-3 rounded-md">
                  {selectedArticle.note}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Подвал */}
      <footer className="bg-[#0A224E] text-white text-center py-4 text-xs mt-auto">
        © Кампус, 2026
      </footer>
    </div>
  );
}
