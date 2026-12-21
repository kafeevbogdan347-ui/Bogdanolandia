import { createContext, useContext } from "react";

export const LanguageContext = createContext(false);

const english: Record<string, string> = {
  "Официальные объявления и новости страны.":
    "Official announcements and national news.",
  "Утверждённая конституция из 46 статей и история редакций.":
    "The approved 46-article constitution and revision history.",
  "Государства, лидеры, столицы и дипломатические связи.":
    "States, leaders, capitals and diplomatic ties.",
  "Псевдонимы, гражданство и должности игроков.":
    "Player aliases, citizenship and offices.",
  "Удостоверения гражданства Minecraft RP.":
    "Minecraft roleplay citizenship documents.",
  "Заседание каждые семь реальных дней. Один голос от фракции.":
    "Meetings every seven real-world days. One vote per faction.",
  "Инициативы граждан и повестка совета.":
    "Citizen proposals and council agendas.",
  "Координаты X/Z, столицы и ориентиры. Ручные данные.":
    "X/Z coordinates, capitals and landmarks. Manually entered data.",
  "Договоры, союзы и мирные соглашения в Minecraft.":
    "Treaties, alliances and peace agreements in Minecraft.",
  "Общение игроков и закрытые каналы фракций.":
    "Player communication and private faction channels.",
  "События, стройки и сроки в реальном и игровом времени.":
    "Events, construction and deadlines in real and game time.",
  "Магазины игроков и торговые площадки.": "Player shops and trading venues.",
  "Обмен исключительно игровыми ресурсами.":
    "Trade in Minecraft resources only.",
  "Заявки и записи игровых сделок.":
    "In-game trade requests and transaction records.",
  "Жалобы, доказательства и апелляции.": "Complaints, evidence and appeals.",
  "Ручные сведения о населении и ресурсах.":
    "Manually recorded population and resource statistics.",
  "Министры, полномочия и задачи.": "Ministers, responsibilities and duties.",
  "История, поселения и руководства сообщества.":
    "History, settlements and community guides.",
  "Управление приглашениями и ролями.": "Manage invitations and roles.",
  Президент: "President",
  Министр: "Minister",
  "Лидер фракции": "Faction leader",
  Гражданин: "Citizen",
  "Независимый игрок": "Independent player",
  Модератор: "Moderator",
  Новости: "News",
  "Конституция и законы": "Constitution & laws",
  Игроки: "Players",
  "Государства и фракции": "States & factions",
  Паспорта: "Passports",
  "Совет фракций": "Faction council",
  Предложения: "Proposals",
  "Карта мира": "World map",
  Дипломатия: "Diplomacy",
  Чат: "Chat",
  Календарь: "Calendar",
  Магазины: "Shops",
  Рынок: "Marketplace",
  Сделки: "Trades",
  Суд: "Court",
  Статистика: "Statistics",
  Министерства: "Ministries",
  Энциклопедия: "Wiki",
  Администрация: "Administration",
  "Требуется приглашение": "Invitation required",
  "Войдите в аккаунт и активируйте приглашение для доступа.":
    "Sign in and activate an invitation to access this section.",
  "Доступ запрещён": "Access denied",
  "Раздел доступен президенту.": "This section is available to the president.",
  "Страница не найдена": "Page not found",
  "Вернитесь на главную.": "Return to the homepage.",
  Продолжить: "Continue",
  Закрыть: "Close",
  Меню: "Menu",
  Тема: "Theme",
  "НАЦИОНАЛЬНЫЕ СИМВОЛЫ": "NATIONAL SYMBOLS",
  "Государственный гимн Богданоландии": "National anthem of Bogdanolandia",
  "Симфонический оркестр, медные духовые, струнные, литавры и смешанный хор.":
    "Symphony orchestra, brass, strings, timpani and mixed choir.",
  "Гимн Богданоландии": "Anthem of Bogdanolandia",
  "Утверждённая запись Suno ожидается.": "Approved Suno recording pending.",
  "Текст гимна": "Anthem lyrics",
  "Будет опубликован вместе с утверждённой записью.":
    "Will be published with the approved recording.",
  "Государственное знамя": "National banner",
  "Таблица узоров Minecraft Wiki ↗": "Banner patterns on Minecraft Wiki ↗",
  "Синее знамя, фиолетовая правая половина (Per Pale Inverted), жёлтая кайма (Bordure). Выберите последовательно эти узоры на ткацком станке. Обычная кайма и зубчатая кайма — разные ванильные узоры.":
    "Blue banner, purple right half (Per Pale Inverted), yellow border (Bordure). Apply these patterns in order on a loom. Bordure and Bordure Indented are distinct vanilla patterns.",
  "Активировать приглашение": "Activate invitation",
  "Создать аккаунт": "Create account",
  "Вход в портал": "Sign in",
  "Для участия требуется приглашение администрации.":
    "You need an invitation from the administration to participate.",
  Пароль: "Password",
  "Игровой ник": "Minecraft username",
  "Код приглашения": "Invitation code",
  "Подождите…": "Please wait…",
  "Уже есть аккаунт": "Already have an account",
  "Регистрация по приглашению": "Register with invitation",
  "Никнейм и Gent ID требуют доверенного сервера аутентификации. Email хранится в Firebase Auth.":
    "Username-only and Gent ID require a trusted authentication backend. Email is stored in Firebase Auth.",
  "записей на странице": "records on this page",
  "+ Добавить запись": "+ Add record",
  "Утверждённые 46 статей ожидаются. Публикации содержат версии и изменения.":
    "The approved 46 articles are pending. Publications contain revisions and changes.",
  "Независимость допустима. Запрещены офлайн-рейды, полное уничтожение поселений и разграбление. Проверки раз в 30 игровых дней.":
    "Independence is permitted. Offline raids, total settlement destruction and complete looting are prohibited. Inspections every 30 game days.",
  "Масштаб (блоков на 1%)": "Scale (blocks per 1%)",
  "Загрузить фон карты": "Upload map background",
  "Карта Minecraft X/Z": "Minecraft X/Z map",
  "Ручная карта · центр X: 0 Z: 0 ·": "Manual map · center X: 0 Z: 0 ·",
  "блоков / 1%": "blocks / 1%",
  "Документы Minecraft Roleplay. Не удостоверяют реальную личность.":
    "Minecraft roleplay documents. They do not establish real-world identity.",
  "Первое заседание — через 7 дней после основания (28.12.2026). Время встречи назначает администрация.":
    "First meeting seven days after founding (28 December 2026). The administration sets the meeting time.",
  Редактирование: "Edit record",
  "Новая запись": "New record",
  Решение: "Decision",
  Название: "Title",
  Описание: "Description",
  Категория: "Category",
  Выбрать: "Select",
  "Категория / статус": "Category / status",
  "Дата / срок": "Date / deadline",
  "ID исходного дела": "Original case ID",
  "Координата X": "X coordinate",
  "Координата Z": "Z coordinate",
  Цвет: "Color",
  "Количество / цена": "Quantity / price",
  "Ресурс / единица": "Resource / unit",
  "UID гражданина": "Citizen UID",
  Сохранить: "Save",
  Отмена: "Cancel",
  "Записей пока нет": "No records yet",
  "Подключение ожидается": "Connection pending",
  "Данные появятся после первой публикации.":
    "Data will appear after the first publication.",
  "Для просмотра и изменения записей требуется Firebase.":
    "Firebase is required to view and edit records.",
  Запись: "Record",
  "Автор / владелец:": "Author / owner:",
  "Дело:": "Case:",
  "Решение:": "Decision:",
  "Запросить обмен": "Request trade",
  "Код фракции:": "Faction code:",
  "Minecraft RP · вымышленный паспорт": "Minecraft RP · fictional passport",
  Редактировать: "Edit",
  "Загрузить ещё": "Load more",
  "За:": "For:",
  "Против:": "Against:",
  "Воздержались:": "Abstained:",
  За: "For",
  Против: "Against",
  Воздержаться: "Abstain",
  "Голос учтён": "Vote recorded",
  "Нет профилей": "No profiles",
  "Игроки появятся после активации приглашений.":
    "Players will appear after activating invitations.",
  Роль: "Role",
  "ID фракции": "Faction ID",
  Должность: "Position",
  Достижения: "Achievements",
  "Изменить ник": "Change username",
  Приглашения: "Invitations",
  "Создайте одноразовый код для нового игрока.":
    "Create a single-use code for a new player.",
  "Создать приглашение": "Create invitation",
  Копировать: "Copy",
  "Журнал действий": "Activity log",
  Обновить: "Refresh",
  "Общий чат": "Global chat",
  "Моя фракция": "My faction",
  Блок: "Block",
  Жалоба: "Report",
  Скрыть: "Hide",
  "Пока нет сообщений.": "No messages yet.",
  "Сообщение…": "Message…",
  Отправить: "Send",
  Разблокировать: "Unblock",
  "Ожидает ответа": "Pending",
  Принято: "Accepted",
  Отклонено: "Declined",
  Отменено: "Cancelled",
  Завершено: "Completed",
  "Перейти на рынок": "Go to marketplace",
  "Нет сделок": "No trades",
  "Создайте запрос обмена из карточки товара.":
    "Create a trade request from a listing.",
  Покупка: "Purchase",
  Продажа: "Sale",
  Сделка: "Trade",
  Отменить: "Cancel",
  Принять: "Accept",
  Отклонить: "Decline",
  "Подтвердить получение": "Confirm receipt",
  "Жалобы (": "Reports (",
  "Скрыть сообщение": "Hide message",
  Объявление: "Announcement",
  Закон: "Law",
  Открыто: "Open",
  Закрыто: "Closed",
  Союз: "Alliance",
  Договор: "Treaty",
  Спор: "Dispute",
  Предупреждение: "Warning",
  Война: "War",
  Капитуляция: "Surrender",
  Мир: "Peace",
  Проверка: "Inspection",
  "Реальное время": "Real time",
  Подано: "Filed",
  Апелляция: "Appeal",
  Рассмотрение: "Under review",
  "Доступно обновление.": "An update is available.",
  "Для доступа к сообществу активируйте приглашение.":
    "Activate an invitation to access the community.",
  Активировать: "Activate",
  "Локальная тестовая среда Firebase": "Local Firebase test environment",
  "Сине-фиолетовый флаг с золотой каймой":
    "Blue-purple flag with a gold border",
};

export function translate(text: string, en: boolean): string {
  return en ? (english[text] ?? text) : text;
}

export function useI18n() {
  const en = useContext(LanguageContext);
  return (text: string) => translate(text, en);
}
