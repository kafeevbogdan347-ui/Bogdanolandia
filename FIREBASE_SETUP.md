# Настройка Firebase

Выделенный проект `bogdanolandia-gent`. Firebase Spark, биллинг выключен при проверке. Web App: `1:870854214910:web:03a0fd8606f52c3dbdd1af`. Регион Firestore europe-west3 выбран для независимого проекта. Никогда не используйте проекты Gent ID или АСОШ Таймер.

1. В консоли откройте только bogdanolandia-gent. Убедитесь, что план Spark и биллинг отключён.
2. Создайте стандартную Cloud Firestore БД в production mode (закрытые правила). Проверьте конфигурацию и доступность БД. Не используйте test mode.
3. Проверьте Email/Password; включите Google с адресом поддержки владельца и разрешённым доменом GitHub Pages. Не активируйте Anonymous.
4. После успешных тестов примените только проверенные правила и индексы командой `npx firebase-tools@latest deploy --project bogdanolandia-gent --only firestore:rules,firestore:indexes`. Проверьте опубликованную версию.
5. Публичная конфигурация SDK сохранена в src/firebase-public-config.ts; при необходимости параметры можно переопределить через .env.local или переменные GitHub Actions (см. .env.example). API key клиента Firebase — публичная конфигурация; service account, private key и OAuth client secret запрещены в репозитории.
6. Зарегистрируйте аккаунт владельца в Firebase Auth непосредственно в консоли. Проверьте UID. Через Firestore Console создайте `users/{uid}` со следующими полями: username = Богдан, role = president, faction = пустая строка, position = Президент, achievements = пустая строка, invite = пустая строка, createdAt = timestamp, auditId = пустая строка. Убедитесь, что других president нет. Клиентские правила запрещают создание и изменение роли президента.
7. В GitHub Settings → Pages выберите GitHub Actions. Workflow публикует сайт после успешных тестов и сверки хеша правил с опубликованной проверенной версией. При изменении правил сначала запустите эмуляторные тесты, примените и перепроверьте правила, затем обновите их SHA-256 в workflow.

Google OAuth и email/password поддерживаются Firebase SDK. Уникальный username-only требует проверенного сервера для сопоставления логина, ограничения попыток и Firebase Custom Token. Gent ID требует доверенного обмена токенами, проверки issuer/audience/signature и выпуска Custom Token. Эти серверы не размещаются на статических GitHub Pages. Не подставляйте синтетические email и не публикуйте секреты.
